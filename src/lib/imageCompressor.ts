/**
 * Client-side high performance image compressor for web and mobile devices.
 * Compresses large camera photos (e.g. 5MB-12MB) down to ~80KB-200KB
 * preserving crystal-clear e-commerce product display quality.
 */
function canvasToBlobPromise(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality)
  })
}

export async function compressImage(
  file: File,
  maxWidth = 1080,
  maxHeight = 1600,
  quality = 0.78
): Promise<File> {
  if (!file.type.startsWith('image/') || file.type.includes('svg') || file.type.includes('gif')) {
    return file
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()

    img.onload = async () => {
      try {
        let width = img.width
        let height = img.height

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height)
          width = Math.round(width * ratio)
          height = Math.round(height * ratio)
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        if (!ctx) {
          URL.revokeObjectURL(objectUrl)
          resolve(file)
          return
        }

        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(img, 0, 0, width, height)

        let blob = await canvasToBlobPromise(canvas, 'image/webp', quality)
        // Second pass at slightly lower quality if photo is still large (>220KB)
        if (blob && blob.size > 220 * 1024) {
          const tighter = await canvasToBlobPromise(canvas, 'image/webp', 0.65)
          if (tighter && tighter.size < blob.size) blob = tighter
        }

        URL.revokeObjectURL(objectUrl)
        if (!blob) {
          resolve(file)
          return
        }

        const compressedFile = new File(
          [blob],
          file.name.replace(/\.[^/.]+$/, '') + '.webp',
          {
            type: 'image/webp',
            lastModified: Date.now(),
          }
        )

        resolve(compressedFile.size < file.size ? compressedFile : file)
      } catch {
        URL.revokeObjectURL(objectUrl)
        resolve(file)
      }
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(file)
    }

    img.src = objectUrl
  })
}
