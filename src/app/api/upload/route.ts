import { NextRequest, NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import path from 'path'
import fs from 'fs'
import { verifyAdmin } from '@/lib/adminAuth'

const MAX_FILE_SIZE = 15 * 1024 * 1024 // 15MB limit for modern mobile camera photos
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.heic', '.heif', '.avif']
const ALLOWED_MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.heic': 'image/heic',
  '.heif': 'image/heif',
  '.avif': 'image/avif',
}

function isValidImageBuffer(buffer: Buffer): boolean {
  if (buffer.length < 4) return false
  // JPEG: FF D8 FF
  if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) return true
  // PNG: 89 50 4E 47
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) return true
  // GIF: 47 49 46 38
  if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x38) return true
  // WEBP: RIFF ... WEBP
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return true
  // HEIC / AVIF: ftyp box
  if (buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp') return true
  return false
}

export async function POST(req: NextRequest) {
  try {
    // 1. Authentication & RBAC Check
    const canUpload = (await verifyAdmin(req, 'products')) || (await verifyAdmin(req, 'banners'))
    if (!canUpload) {
      return NextResponse.json({ error: 'Unauthorized: Catalog or Banner staff access required' }, { status: 401 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File | null
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    // 2. File Size Enforcement
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File size exceeds maximum limit of 15MB' }, { status: 400 })
    }

    // 3. Extension & Content-Type Whitelisting (Disallows SVG to prevent Stored XSS)
    const ext = path.extname(file.name || '').toLowerCase()
    const isAllowedExt = ALLOWED_EXTENSIONS.includes(ext)

    if (!isAllowedExt) {
      return NextResponse.json({ error: 'Invalid file format. Please upload JPG, PNG, WEBP, or HEIC image files.' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // 4. Magic byte inspection to verify authentic image payload
    if (!isValidImageBuffer(buffer)) {
      return NextResponse.json({ error: 'Corrupt or illegitimate image file content rejected' }, { status: 400 })
    }

    try {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads')
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true })
      }

      // 4. Strict Filename Sanitization & Collision Resistance
      const safeExt = ext && ALLOWED_EXTENSIONS.includes(ext) ? ext : '.webp'
      const uniquePrefix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
      const cleanBaseName = path.basename(file.name || 'product', ext).replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 50)
      const finalName = `${uniquePrefix}-${cleanBaseName}${safeExt}`
      const filepath = path.join(uploadDir, finalName)

      await writeFile(filepath, buffer)

      return NextResponse.json({ url: `/uploads/${finalName}` })
    } catch (fsErr) {
      console.warn('Filesystem write failed (serverless read-only), falling back to data URI:', fsErr)
      const base64 = buffer.toString('base64')
      const safeExt = ext && ALLOWED_EXTENSIONS.includes(ext) ? ext : '.webp'
      const mime = ALLOWED_MIME_BY_EXT[safeExt] || 'image/webp'
      return NextResponse.json({ url: `data:${mime};base64,${base64}` })
    }
  } catch (error) {
    console.error('Upload Security Error:', error)
    return NextResponse.json({ error: 'Failed to upload file securely' }, { status: 500 })
  }
}
