/**
 * Safe product save helper that stays strictly beneath Vercel's 4.5 MB request body limit
 * by automatically streaming large base64 product/variant image galleries in <1.5 MB chunks.
 */

const SAFE_SINGLE_PAYLOAD_BYTES = 2 * 1024 * 1024 // 2 MB
const CHUNK_TARGET_BYTES = 1.4 * 1024 * 1024 // 1.4 MB

function byteSize(obj: unknown): number {
  return new TextEncoder().encode(JSON.stringify(obj)).length
}

async function parseResponseError(res: Response, fallback: string): Promise<string> {
  if (res.status === 413) {
    return 'Selected images are too large to send together. Please upload smaller photos or fewer per variant.'
  }
  const text = await res.text().catch(() => '')
  try {
    const json = JSON.parse(text)
    if (json?.error) return String(json.error)
  } catch {}
  return text && text.length < 200 ? text : fallback
}

interface PendingVariantChunk {
  variantIndex: number
  image: string
}

function splitPayloadForChunkedSave(payload: any) {
  const rawImages: string[] = Array.isArray(payload.images) ? payload.images.filter(Boolean) : []
  const rawVariants: any[] = Array.isArray(payload.variants) ? payload.variants : []

  // Keep lightweight non-data URLs inline; queue heavy data URIs if total exceeds single-request limit
  const initialImages: string[] = []
  const queuedImages: string[] = []

  for (const img of rawImages) {
    if (typeof img === 'string' && img.startsWith('data:image')) {
      queuedImages.push(img)
    } else {
      initialImages.push(img)
    }
  }

  const queuedVariantImages: PendingVariantChunk[] = []
  const strippedVariants = rawVariants.map((v, variantIndex) => {
    const copy = { ...v }
    const vImgs: string[] = Array.isArray(copy.images)
      ? copy.images.filter(Boolean)
      : copy.image
      ? [copy.image]
      : []

    const inlineImgs: string[] = []
    for (const img of vImgs) {
      if (typeof img === 'string' && img.startsWith('data:image')) {
        queuedVariantImages.push({ variantIndex, image: img })
      } else {
        inlineImgs.push(img)
      }
    }
    copy.images = inlineImgs
    delete copy.image
    return copy
  })

  return { initialImages, queuedImages, strippedVariants, queuedVariantImages }
}

async function flushImageChunks(
  productId: string,
  queuedImages: string[],
  queuedVariantImages: PendingVariantChunk[],
  finalIsActive: boolean,
  options?: {
    isUpdate?: boolean
    initialImages?: string[]
    initialVariantImagesByIndex?: Record<number, string[]>
  }
) {
  const isUpdate = Boolean(options?.isUpdate)
  let sentFirstProductBatch = false

  // Batch main product images under CHUNK_TARGET_BYTES
  let currentBatch: string[] = []
  let currentBytes = 0

  const sendProductBatch = async (imgs: string[], activate?: boolean) => {
    const isFirst = isUpdate && !sentFirstProductBatch
    sentFirstProductBatch = true
    const res = await fetch(`/api/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appendImagesBatch: {
          productImages: imgs,
          ...(isFirst
            ? { replaceImages: true, initialImages: options?.initialImages || [] }
            : {}),
          ...(typeof activate === 'boolean' ? { isActive: activate } : {}),
        },
      }),
    })
    if (!res.ok) {
      throw new Error(await parseResponseError(res, 'Failed to upload product image batch'))
    }
  }

  const hasVariantChunks = queuedVariantImages.length > 0

  for (let i = 0; i < queuedImages.length; i++) {
    const img = queuedImages[i]
    const len = img.length
    if (currentBatch.length > 0 && currentBytes + len > CHUNK_TARGET_BYTES) {
      await sendProductBatch(currentBatch)
      currentBatch = []
      currentBytes = 0
    }
    currentBatch.push(img)
    currentBytes += len
  }
  if (currentBatch.length > 0) {
    await sendProductBatch(currentBatch, hasVariantChunks ? undefined : finalIsActive)
  }

  // Batch variant images under CHUNK_TARGET_BYTES
  let varBatch: Array<{
    variantIndex: number
    images: string[]
    replaceImages?: boolean
    initialImages?: string[]
  }> = []
  let varBytes = 0
  const replacedVariantIndices = new Set<number>()

  const sendVariantBatch = async (
    items: Array<{
      variantIndex: number
      images: string[]
      replaceImages?: boolean
      initialImages?: string[]
    }>,
    activate?: boolean
  ) => {
    const res = await fetch(`/api/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appendImagesBatch: {
          variantImages: items,
          ...(typeof activate === 'boolean' ? { isActive: activate } : {}),
        },
      }),
    })
    if (!res.ok) {
      throw new Error(await parseResponseError(res, 'Failed to upload variant image batch'))
    }
  }

  for (const entry of queuedVariantImages) {
    const len = entry.image.length
    if (varBatch.length > 0 && varBytes + len > CHUNK_TARGET_BYTES) {
      await sendVariantBatch(varBatch)
      varBatch = []
      varBytes = 0
    }
    const existingGroup = varBatch.find((g) => g.variantIndex === entry.variantIndex)
    if (existingGroup) {
      existingGroup.images.push(entry.image)
    } else {
      const shouldReplace = isUpdate && !replacedVariantIndices.has(entry.variantIndex)
      if (shouldReplace) replacedVariantIndices.add(entry.variantIndex)
      varBatch.push({
        variantIndex: entry.variantIndex,
        images: [entry.image],
        ...(shouldReplace
          ? {
              replaceImages: true,
              initialImages: options?.initialVariantImagesByIndex?.[entry.variantIndex] || [],
            }
          : {}),
      })
    }
    varBytes += len
  }
  if (varBatch.length > 0) {
    await sendVariantBatch(varBatch, finalIsActive)
  }
}

export async function saveProductSafely(
  mode: 'create' | 'update',
  payload: any,
  targetId?: string
): Promise<any> {
  const endpoint =
    mode === 'create'
      ? '/api/products'
      : `/api/products/${encodeURIComponent(targetId || '')}`
  const method = mode === 'create' ? 'POST' : 'PATCH'

  // Fast path: fits cleanly in a single request
  if (byteSize(payload) <= SAFE_SINGLE_PAYLOAD_BYTES) {
    const res = await fetch(endpoint, {
      method,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      throw new Error(await parseResponseError(res, 'Server error occurred while saving product'))
    }
    return res.json()
  }

  // Chunked path: split heavy data URIs cleanly so no single HTTP request exceeds 4.5 MB
  const { initialImages, queuedImages, strippedVariants, queuedVariantImages } =
    splitPayloadForChunkedSave(payload)

  const hasQueued = queuedImages.length > 0 || queuedVariantImages.length > 0
  const initialVariantImagesByIndex: Record<number, string[]> = {}
  strippedVariants.forEach((v, idx) => {
    if (Array.isArray(v.images)) {
      initialVariantImagesByIndex[idx] = v.images
    }
  })

  const basePayload: any = {
    ...payload,
    // On update with queued image chunks, preserve existing DB images until chunk batches succeed
    ...(mode === 'update' && queuedImages.length > 0
      ? { images: undefined }
      : { images: initialImages }),
    variants: strippedVariants,
    ...(mode === 'update' && queuedVariantImages.length > 0
      ? { preserveQueuedVariantImages: true }
      : {}),
    // Keep newly created products unpublished until all image batches finish
    isActive: mode === 'create' && hasQueued ? false : Boolean(payload.isActive),
  }

  const baseRes = await fetch(endpoint, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(basePayload),
  })
  if (!baseRes.ok) {
    throw new Error(await parseResponseError(baseRes, 'Server error occurred while saving product'))
  }

  const baseData = await baseRes.json()
  const savedId = baseData?.product?.id || targetId
  if (!savedId) {
    throw new Error('Product saved without a valid ID')
  }

  if (hasQueued) {
    await flushImageChunks(savedId, queuedImages, queuedVariantImages, Boolean(payload.isActive), {
      isUpdate: mode === 'update',
      initialImages,
      initialVariantImagesByIndex,
    })
  }

  return baseData
}
