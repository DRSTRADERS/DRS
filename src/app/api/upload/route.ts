import { NextRequest, NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import path from 'path'
import fs from 'fs'
import { verifyAdmin } from '@/lib/adminAuth'

const MAX_FILE_SIZE = 15 * 1024 * 1024 // 15MB limit for modern mobile camera photos
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.heic', '.heif', '.avif', '.svg', '']

export async function POST(req: NextRequest) {
  try {
    // 1. Authentication & RBAC Check
    if (!await verifyAdmin(req)) {
      return NextResponse.json({ error: 'Unauthorized: Admin privileges required' }, { status: 401 })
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

    // 3. Extension & MIME Type Whitelisting
    const ext = path.extname(file.name || '').toLowerCase()
    const isImageMime = file.type?.startsWith('image/') || file.type === 'application/octet-stream' || !file.type
    const isAllowedExt = ALLOWED_EXTENSIONS.includes(ext) || !ext

    if (!isImageMime && !isAllowedExt) {
      return NextResponse.json({ error: 'Invalid file format. Please upload JPG, PNG, WEBP, or HEIC image files.' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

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
      const mime = file.type && file.type.startsWith('image/') ? file.type : 'image/webp'
      return NextResponse.json({ url: `data:${mime};base64,${base64}` })
    }
  } catch (error) {
    console.error('Upload Security Error:', error)
    return NextResponse.json({ error: 'Failed to upload file securely' }, { status: 500 })
  }
}
