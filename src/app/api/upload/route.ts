import { NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import path from 'path'
import fs from 'fs'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB limit
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif']
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export async function POST(req: Request) {
  try {
    // 1. Authentication & RBAC Check
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized: Admin privileges required' }, { status: 401 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File | null
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    // 2. File Size Enforcement
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File size exceeds maximum limit of 5MB' }, { status: 400 })
    }

    // 3. Extension & MIME Type Whitelisting
    const ext = path.extname(file.name).toLowerCase()
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return NextResponse.json({ error: 'Invalid file type. Only JPG, PNG, WEBP, and GIF are allowed.' }, { status: 400 })
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid MIME type. Only image files are allowed.' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    try {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads')
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true })
      }

      // 4. Strict Filename Sanitization & Collision Resistance
      const uniquePrefix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
      const cleanBaseName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 50)
      const finalName = `${uniquePrefix}-${cleanBaseName}${ext}`
      const filepath = path.join(uploadDir, finalName)

      await writeFile(filepath, buffer)

      return NextResponse.json({ url: `/uploads/${finalName}` })
    } catch (fsErr) {
      console.warn('Filesystem write failed (serverless read-only), falling back to data URI:', fsErr)
      const base64 = buffer.toString('base64')
      const mime = file.type || 'image/jpeg'
      return NextResponse.json({ url: `data:${mime};base64,${base64}` })
    }
  } catch (error) {
    console.error('Upload Security Error:', error)
    return NextResponse.json({ error: 'Failed to upload file securely' }, { status: 500 })
  }
}
