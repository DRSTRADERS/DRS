'use client'
import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Save, X, Image as ImageIcon, Loader2 } from 'lucide-react'
import { Banner } from '@prisma/client'

export default function AdminBannersPage() {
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
      const res = await fetch('/api/banners')
      const data = await res.json()
      setBanners(data.banners)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return
    setUploadingImage(true)
    const formData = new FormData()
    formData.append('file', e.target.files[0])
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (data.url) {
        setForm({ ...form, image: data.url })
      } else {
        alert('Upload failed: No URL returned')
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
      if (editingId) {
        await fetch(`/api/banners/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        })
      } else {
        await fetch('/api/banners', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        })
      }
      setEditingId(null)
      setIsCreating(false)
      fetchBanners()
    } catch (err) {
      console.error(err)
      alert('Failed to save banner')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this banner?')) return
    try {
      await fetch(`/api/banners/${id}`, { method: 'DELETE' })
      fetchBanners()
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
        type: 'hero', title: '', subtitle: '', image: '', link: '', ctaText: '', order: banners.length, isActive: true
      })
      setIsCreating(true)
    }
  }

  if (loading) return <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-brand-500" /></div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Banner Manager</h1>
        {!isCreating && !editingId && (
          <button onClick={() => openEditor()} className="btn btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add New Banner
          </button>
        )}
      </div>

      {(isCreating || editingId) && (
        <div className="card p-6 mb-8 border-2 border-brand-100 bg-brand-50/30">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">{editingId ? 'Edit Banner' : 'Create New Banner'}</h2>
            <button onClick={() => { setEditingId(null); setIsCreating(false); }} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Banner Type</label>
                <select 
                  value={form.type} 
                  onChange={e => setForm({...form, type: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2 font-medium"
                >
                  <option value="hero">Homepage Top Hero Slider</option>
                  <option value="clothes">Clothes Page Hero Banner (/clothes)</option>
                  <option value="coconut_products">Coconut Products Page Hero Banner (/coconut-products)</option>
                  <option value="saree">Sarees Page Hero Banner (Legacy)</option>
                  <option value="cocopeat">Cocopeat Page Hero Banner (Legacy)</option>
                  <option value="promotional">Promotional Strip</option>
                  <option value="category">Category Banner (General)</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input type="text" value={form.title || ''} onChange={e => setForm({...form, title: e.target.value})} className="w-full border rounded-lg px-3 py-2" placeholder="e.g. Grand Clothes Sale" />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Subtitle</label>
                <input type="text" value={form.subtitle || ''} onChange={e => setForm({...form, subtitle: e.target.value})} className="w-full border rounded-lg px-3 py-2" placeholder="e.g. Up to 50% Off" />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">CTA Button Text</label>
                  <input type="text" value={form.ctaText || ''} onChange={e => setForm({...form, ctaText: e.target.value})} className="w-full border rounded-lg px-3 py-2" placeholder="e.g. Shop Now" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Link URL</label>
                  <input type="text" value={form.link || ''} onChange={e => setForm({...form, link: e.target.value})} className="w-full border rounded-lg px-3 py-2" placeholder="e.g. /clothes?sort=sale" />
                </div>
              </div>
              
              <div className="flex items-center gap-6">
                <div>
                  <label className="block text-sm font-medium mb-1">Display Order</label>
                  <input type="number" value={form.order || 0} onChange={e => setForm({...form, order: parseInt(e.target.value) || 0})} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <label className="flex items-center gap-2 mt-6 cursor-pointer">
                  <input type="checkbox" checked={form.isActive} onChange={e => setForm({...form, isActive: e.target.checked})} className="w-5 h-5 text-brand-600 rounded" />
                  <span className="font-medium">Banner is Active</span>
                </label>
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium mb-1">Banner Image</label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 bg-white text-center">
                {form.image ? (
                  <div className="relative aspect-[21/9] w-full rounded-lg overflow-hidden group">
                    <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                    <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white font-medium">
                      <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                      {uploadingImage ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Change Image'}
                    </label>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center py-12 cursor-pointer hover:bg-gray-50 rounded-lg transition-colors">
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                    {uploadingImage ? (
                      <Loader2 className="w-8 h-8 text-gray-400 animate-spin mb-3" />
                    ) : (
                      <ImageIcon className="w-12 h-12 text-gray-400 mb-3" />
                    )}
                    <span className="text-sm text-gray-600 font-medium">{uploadingImage ? 'Uploading...' : 'Click to upload banner image'}</span>
                  </label>
                )}
              </div>
              <p className="text-xs text-gray-500">Recommended aspect ratio: 21:9 for Hero banners (e.g. 1920x820px).</p>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end">
            <button onClick={handleSave} disabled={uploadingImage || !form.image} className="btn btn-primary flex items-center gap-2">
              <Save className="w-4 h-4" /> Save Banner
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {banners.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 border-dashed">
            <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No banners uploaded yet</p>
          </div>
        ) : (
          banners.map(banner => (
            <div key={banner.id} className={`card p-4 flex flex-col md:flex-row gap-4 items-start ${!banner.isActive ? 'opacity-60' : ''}`}>
              <div className="relative w-full md:w-64 h-32 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 shadow-inner">
                <img src={banner.image} alt={banner.title || ''} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 w-full">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2.5 py-1 rounded-md font-semibold shadow-sm border ${
                      banner.type === 'clothes' || banner.type === 'saree' ? 'bg-pink-50 text-pink-700 border-pink-200' :
                      banner.type === 'coconut_products' || banner.type === 'cocopeat' ? 'bg-green-50 text-green-700 border-green-200' :
                      banner.type === 'hero' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                      'bg-gray-100 text-gray-700 border-gray-200'
                    }`}>
                      {banner.type === 'clothes' || banner.type === 'saree' ? 'Clothes Page' :
                       banner.type === 'coconut_products' || banner.type === 'cocopeat' ? 'Coconut Products Page' :
                       banner.type === 'hero' ? 'Homepage Hero' :
                       banner.type}
                    </span>
                    <span className={`text-xs px-2.5 py-1 rounded-md font-medium shadow-sm border ${ banner.isActive ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200' }`}>{banner.isActive ? 'Live' : 'Hidden'}</span>
                    <span className="text-xs text-gray-500 font-medium ml-2">Order: {banner.order}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEditor(banner)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-200">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(banner.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <h3 className="font-bold text-lg text-gray-900">{banner.title || 'Untitled Banner'}</h3>
                {banner.subtitle && <p className="text-sm text-gray-600 mb-2">{banner.subtitle}</p>}
                
                <div className="flex flex-wrap gap-4 mt-3">
                  {banner.link && (
                    <div className="text-xs bg-gray-50 px-2 py-1 rounded border border-gray-200">
                      <span className="text-gray-500 mr-1">URL:</span>
                      <a href={banner.link} target="_blank" rel="noreferrer" className="text-brand-600 font-medium hover:underline">{banner.link}</a>
                    </div>
                  )}
                  {banner.ctaText && (
                    <div className="text-xs bg-gray-50 px-2 py-1 rounded border border-gray-200">
                      <span className="text-gray-500 mr-1">Button:</span>
                      <span className="font-medium text-gray-900">{banner.ctaText}</span>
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
