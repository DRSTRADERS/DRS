import { NextRequest, NextResponse } from 'next/server'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string[] } }
) {
  try {
    const [type, id, indexStr] = params.slug || []

    if (!type || !id) {
      return new NextResponse('Bad Request', { status: 400 })
    }

    let dataUri = ''

    if (type === 'banner') {
      const banner = await prisma.banner.findUnique({
        where: { id },
        select: { image: true },
      })
      if (banner?.image) {
        dataUri = banner.image
      }
    } else if (type === 'product') {
      const product = await prisma.product.findUnique({
        where: { id },
        select: { images: true, variants: true },
      })
      if (product) {
        if (indexStr && indexStr.startsWith('v-')) {
          const parts = indexStr.split('-')
          const vIdx = parseInt(parts[1] || '0', 10)
          const imgIdx = parseInt(parts[2] || '0', 10)
          const variants = parseJSON<any[]>(product.variants, [])
          const v = variants[vIdx]
          if (v) {
            const vImgs = Array.isArray(v.images) ? v.images : (v.image ? [v.image] : [])
            dataUri = vImgs[imgIdx] || vImgs[0] || ''
          }
        }
        if (!dataUri && product.images) {
          const images = parseJSON<string[]>(product.images, [])
          const idx = parseInt(indexStr || '0', 10) || 0
          dataUri = images[idx] || images[0] || ''
        }
      }
    }

    if (!dataUri) {
      return new NextResponse('Image Not Found', { status: 404 })
    }

    // If it's already an external HTTP URL or safe relative path, redirect to it (block protocol-relative //)
    if (
      dataUri.startsWith('http://') ||
      dataUri.startsWith('https://') ||
      (dataUri.startsWith('/') && !dataUri.startsWith('//'))
    ) {
      return NextResponse.redirect(new URL(dataUri, req.url), 302)
    }

    // If it's a data URI: data:[<mediatype>][;base64],<data>
    const match = dataUri.match(/^data:([^;]+);base64,(.+)$/)
    if (!match) {
      return new NextResponse('Invalid Image Data', { status: 400 })
    }

    const mime = (match[1] || '').toLowerCase()
    const ALLOWED_IMAGE_MIMES = new Set([
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/avif',
    ])
    if (!ALLOWED_IMAGE_MIMES.has(mime)) {
      return new NextResponse('Unsupported Image Type', { status: 400 })
    }

    const safeMime = mime === 'image/jpg' ? 'image/jpeg' : mime
    const base64Data = match[2]
    const buffer = Buffer.from(base64Data, 'base64')

    const hasVersion = Boolean(req.nextUrl.searchParams.get('v'))
    const cacheHeader = hasVersion
      ? 'public, max-age=31536000, s-maxage=31536000, immutable'
      : 'public, max-age=60, s-maxage=300, stale-while-revalidate=3600'

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': safeMime,
        'Content-Length': buffer.length.toString(),
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': cacheHeader,
        'CDN-Cache-Control': cacheHeader,
        'Vercel-CDN-Cache-Control': cacheHeader,
      },
    })
  } catch (error: any) {
    console.error('Error serving dynamic image:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}
