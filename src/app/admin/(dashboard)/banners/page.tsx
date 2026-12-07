'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Edit2, Trash2, Save, X, Image as ImageIcon, Loader2, Sparkles, Check, ExternalLink } from 'lucide-react'
import { Banner } from '@prisma/client'

export default function AdminBannersPage() {
  const router = useRouter()
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  
  const [form, setForm] = useState<Partial<Banner>>({
    type: 'hero',
    title: '',
    subtitle: '',
    image: '',
    link: '',
    ctaText: '',
    order: 0,
    isActive: true
  })

  useEffect(() => {
    fetchBanners()
  }, [])

  const fetchBanners = async () => {
    try {
      const res = await fetch('/api/banners', { cache: 'no-store' })
      const data = await res.json()
      setBanners(data.banners || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const compressBannerIfNeeded = (file: File): Promise<File> =>
    new Promise((resolve) => {
      if (file.size <= 1.5 * 1024 * 1024) {
        resolve(file)
        return
      }
      const img = new Image()
      const objectUrl = URL.createObjectURL(file)
      img.onload = () => {
        try {
          const maxWidth = 1920
          const scale = img.width > maxWidth ? maxWidth / img.width : 1
          const canvas = document.createElement('canvas')
          canvas.width = Math.round(img.width * scale)
          canvas.height = Math.round(img.height * scale)
          const ctx = canvas.getContext('2d')
          if (!ctx) {
            URL.revokeObjectURL(objectUrl)
            resolve(file)
            return
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
          canvas.toBlob(
            (blob) => {
              URL.revokeObjectURL(objectUrl)
              if (!blob) {
                resolve(file)
                return
              }
              const compressed = new File([blob], file.name.replace(/\.[^.]+$/, '.webp'), {
                type: 'image/webp',
              })
              resolve(compressed.size < file.size ? compressed : file)
            },
            'image/webp',
            0.86
          )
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0]
    if (!picked) return
    setUploadingImage(true)
    try {
      const optimized = await compressBannerIfNeeded(picked)
      const formData = new FormData()
      formData.append('file', optimized)
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.url) {
        setForm((prev) => ({ ...prev, image: data.url }))
      } else {
        alert(data.error || 'Upload failed: Please try a smaller JPG or WebP image (under 3 MB).')
      }
    } catch (err) {
      console.error('Upload failed', err)
      alert('Image upload failed.')
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSave = async () => {
    try {
      const res = editingId
        ? await fetch(`/api/banners/${editingId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(form),
          })
        : await fetch('/api/banners', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(form),
          })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        alert(data.error || 'Failed to save banner. Please ensure image size is under 3 MB.')
        return
      }
      setEditingId(null)
      setIsCreating(false)
      await fetchBanners()
      router.refresh()
    } catch (err) {
      console.error(err)
      alert('Failed to save banner')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this banner?')) return
    try {
      const res = await fetch(`/api/banners/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        alert(data.error || 'Failed to delete banner')
        return
      }
      await fetchBanners()
      router.refresh()
    } catch (err) {
      console.error(err)
      alert('Failed to delete banner')
    }
  }

  const openEditor = (b?: Banner) => {
    if (b) {
      setEditingId(b.id)
      setForm(b)
      setIsCreating(false)
    } else {
      setEditingId(null)
      setForm({
        type: 'hero',
        title: '',
        subtitle: '',
        image: '',
        link: '',
        ctaText: '',
        order: banners.length,
        isActive: true
      })
      setIsCreating(true)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-80 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
        <p className="text-xs font-semibold text-gray-500">Loading Banners...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-100/70 px-2.5 py-0.5 rounded-full">
              Storefront Visuals
            </span>
            <span className="text-xs text-gray-500 font-medium">({banners.length} banners configured)</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">
            Hero & Category Banners
          </h2>
        </div>

        {!isCreating && !editingId && (
          <button
            onClick={() => openEditor()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl saree-gradient text-white font-bold text-sm shadow-lg shadow-fuchsia-600/25 hover:shadow-xl hover:shadow-fuchsia-600/35 hover:-translate-y-0.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Banner</span>
          </button>
        )}
      </div>

      {/* Editor Card */}
      {(isCreating || editingId) && (
        <div className="rounded-3xl bg-white/95 backdrop-blur-2xl border-2 border-purple-200 p-6 sm:p-8 shadow-2xl shadow-purple-950/10 space-y-6 animate-scaleIn">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl saree-gradient text-white flex items-center justify-center shadow-md">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-gray-900">
                  {editingId ? 'Edit Store Banner' : 'Create New Store Banner'}
                </h3>
                <p className="text-xs text-gray-500">Design eye-catching promotions for homepage and category tops</p>
              </div>
            </div>

            <button
              onClick={() => { setEditingId(null); setIsCreating(false); }}
              className="p-2 text-gray-400 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                  Banner Placement *
                </label>
                <select
                  value={form.type}
                  onChange={e => setForm({...form, type: e.target.value})}
                  className="input-field font-semibold text-sm"
                >
                  <option value="hero">Homepage Main Hero Slider (Top of /)</option>
                  <option value="saree">Saree Boutique Hero (/sarees)</option>
                  <option value="promotional">Promotional Highlight Strip</option>
                  <option value="category">Saree Collection Banner</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                  Headline Title
                </label>
                <input
                  type="text"
                  value={form.title || ''}
                  onChange={e => setForm({...form, title: e.target.value})}
                  className="input-field font-semibold text-sm"
                  placeholder="e.g. Festival Saree Edit 2025"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                  Subtitle / Promo Tagline
                </label>
                <input
                  type="text"
                  value={form.subtitle || ''}
                  onChange={e => setForm({...form, subtitle: e.target.value})}
                  className="input-field text-sm"
                  placeholder="e.g. Discover handpicked silks directly from Salem, Tamil Nadu"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                    Button CTA
                  </label>
                  <input
                    type="text"
                    value={form.ctaText || ''}
                    onChange={e => setForm({...form, ctaText: e.target.value})}
                    className="input-field text-sm font-semibold"
                    placeholder="e.g. Shop Now"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                    Destination Link
                  </label>
                  <input
                    type="text"
                    value={form.link || ''}
                    onChange={e => setForm({...form, link: e.target.value})}
                    className="input-field text-sm"
                    placeholder="e.g. /clothes?sort=bestseller"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 pt-2">
                <div className="w-28">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={form.order || 0}
                    onChange={e => setForm({...form, order: parseInt(e.target.value) || 0})}
                    className="input-field font-bold text-center"
                  />
                </div>

                <label className="flex items-center gap-2 mt-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={e => setForm({...form, isActive: e.target.checked})}
                    className="w-5 h-5 rounded-lg text-purple-600 focus:ring-purple-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-gray-900 block">Banner is Active</span>
                    <span className="text-[11px] text-gray-400">Render live on customer view</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                Banner Artwork / Photo *
              </label>

              <div className="rounded-3xl border-2 border-dashed border-purple-200 bg-purple-50/20 p-4 text-center">
                {form.image ? (
                  <div className="relative aspect-[21/9] w-full rounded-2xl overflow-hidden group shadow-md border border-purple-100">
                    <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                    <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white font-bold text-xs backdrop-blur-sm">
                      <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                      {uploadingImage ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Change Banner Photo'}
                    </label>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center py-12 cursor-pointer hover:bg-purple-50/50 rounded-2xl transition-colors">
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                    {uploadingImage ? (
                      <Loader2 className="w-8 h-8 text-purple-600 animate-spin mb-3" />
                    ) : (
                      <ImageIcon className="w-10 h-10 text-purple-300 mb-3" />
                    )}
                    <span className="text-xs font-bold text-purple-700">
                      {uploadingImage ? 'Uploading Image...' : 'Click to Upload High-Res Banner'}
                    </span>
                    <span className="text-[11px] text-gray-400 mt-1">PNG, JPG, or WebP</span>
                  </label>
                )}
              </div>
              <p className="text-[11px] text-gray-400">
                Recommended resolution: 1920×820px or 21:9 ultra-wide for crisp rendering on retina displays.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={() => { setEditingId(null); setIsCreating(false); }}
              className="px-5 py-2.5 rounded-2xl border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={uploadingImage || !form.image}
              className="px-6 py-2.5 rounded-2xl saree-gradient text-white font-bold text-xs shadow-lg shadow-fuchsia-600/30 hover:shadow-xl transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Save & Publish Banner</span>
            </button>
          </div>
        </div>
      )}

      {/* Banners List */}
      <div className="space-y-4">
        {banners.length === 0 ? (
          <div className="py-20 text-center rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-8 shadow-sm">
            <ImageIcon className="w-12 h-12 text-purple-200 mx-auto mb-3" />
            <h3 className="font-display font-bold text-lg text-gray-900 mb-1">No custom banners yet</h3>
            <p className="text-xs text-gray-400 max-w-sm mx-auto mb-5">
              Add hero banners to customize the visual look of your customer storefront.
            </p>
            <button
              onClick={() => openEditor()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl saree-gradient text-white font-bold text-xs shadow-md shadow-fuchsia-600/20"
            >
              <Plus className="w-4 h-4" /> Add First Banner
            </button>
          </div>
        ) : (
          banners.map((banner) => (
            <div
              key={banner.id}
              className={`rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-5 sm:p-6 shadow-sm shadow-purple-950/5 flex flex-col md:flex-row gap-5 items-start hover:shadow-lg transition-all ${
                !banner.isActive ? 'opacity-60 bg-gray-50/50' : ''
              }`}
            >
              <div className="relative w-full md:w-72 h-36 rounded-2xl overflow-hidden flex-shrink-0 bg-gray-100 shadow-sm border border-gray-200">
                <img src={banner.image} alt={banner.title || ''} className="w-full h-full object-cover" />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold">
                  Order #{banner.order}
                </div>
              </div>

              <div className="flex-1 min-w-0 w-full">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs px-3 py-1 rounded-full font-bold bg-purple-100/70 text-purple-800 border border-purple-200/50">
                      {banner.type === 'hero' ? '🏠 Homepage Hero Slider' :
                       banner.type === 'clothes' || banner.type === 'saree' ? '✨ Sarees Hero' :
                       banner.type}
                    </span>

                    <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                      banner.isActive
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-gray-100 text-gray-600 border border-gray-200'
                    }`}>
                      {banner.isActive ? '● Live on Store' : 'Hidden'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditor(banner)}
                      className="p-2 text-purple-600 hover:text-purple-800 hover:bg-purple-50 rounded-xl transition-colors"
                      title="Edit banner"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(banner.id)}
                      className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors"
                      title="Delete banner"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="font-display font-bold text-lg text-gray-900 leading-snug">
                  {banner.title || 'Untitled Banner'}
                </h3>
                {banner.subtitle && (
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed line-clamp-2">
                    {banner.subtitle}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 mt-4 pt-3 border-t border-gray-100 text-xs">
                  {banner.link && (
                    <div className="flex items-center gap-1.5 text-gray-500 font-mono text-[11px] bg-gray-50 px-2.5 py-1 rounded-xl">
                      <span>Target:</span>
                      <a href={banner.link} target="_blank" rel="noreferrer" className="text-purple-700 font-bold hover:underline">
                        {banner.link}
                      </a>
                    </div>
                  )}
                  {banner.ctaText && (
                    <div className="flex items-center gap-1.5 text-gray-500 text-[11px] bg-purple-50 px-2.5 py-1 rounded-xl text-purple-800 font-semibold">
                      <span>CTA:</span>
                      <strong>{banner.ctaText}</strong>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
