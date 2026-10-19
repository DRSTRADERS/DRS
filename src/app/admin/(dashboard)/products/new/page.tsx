'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  Loader2, 
  Plus, 
  Trash2, 
  ArrowLeft, 
  Save, 
  Package, 
  Image as ImageIcon, 
  Layers, 
  ListFilter, 
  Sparkles, 
  Flame, 
  Check,
  Link as LinkIcon
} from 'lucide-react'
import { slugify } from '@/lib/utils'
import { compressImage } from '@/lib/imageCompressor'

export default function NewProductPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', category: 'clothes', subcategory: 'Shirt', description: '', careUsage: '',
    price: '', mrp: '', cost: '', sku: '', stock: '0',
    images: [] as string[], variants: [{ label: '' }] as any[],
    seoTitle: '', seoDesc: '',
    isBestseller: false, isFeatured: false, isActive: true,
    specs: [{ key: '', value: '' }],
  })
  const [uploadingImage, setUploadingImage] = useState(false)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [customUrl, setCustomUrl] = useState('')

  const handleAddCustomUrl = () => {
    if (!customUrl.trim()) return
    setForm({ ...form, images: [...form.images, customUrl.trim()] })
    setCustomUrl('')
    setShowUrlInput(false)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return
    setUploadingImage(true)
    const newImages = [...form.images.filter(Boolean)]
    
    for (let i = 0; i < e.target.files.length; i++) {
      const file = e.target.files[i]
      try {
        // Auto-compress large phone camera photos to under ~200KB
        const compressed = await compressImage(file)
        const formData = new FormData()
        formData.append('file', compressed)

        const res = await fetch('/api/upload', { 
          method: 'POST', 
          credentials: 'include',
          body: formData 
        })
        const data = await res.json()
        if (res.ok && data.url) {
          newImages.push(data.url)
        } else {
          alert(`Image upload error: ${data?.error || 'Failed to upload image'}`)
        }
      } catch (err: any) {
        console.error('Upload error', err)
        alert(`Image upload failed: ${err.message || 'Network error'}`)
      }
    }
    setForm({...form, images: newImages})
    setUploadingImage(false)
  }

  const [uploadingVariantImg, setUploadingVariantImg] = useState<number | null>(null)
  const handleVariantImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (!e.target.files?.length) return
    setUploadingVariantImg(index)
    
    const newV = [...form.variants]
    if (!newV[index].images) newV[index].images = []
    if (newV[index].image) {
      newV[index].images.push(newV[index].image)
      delete newV[index].image
    }

    for (let i = 0; i < e.target.files.length; i++) {
      const file = e.target.files[i]
      try {
        const compressed = await compressImage(file)
        const formData = new FormData()
        formData.append('file', compressed)

        const res = await fetch('/api/upload', { 
          method: 'POST', 
          credentials: 'include',
          body: formData 
        })
        const data = await res.json()
        if (res.ok && data.url) {
          newV[index].images.push(data.url)
        } else {
          alert(`Variant image error: ${data?.error || 'Failed to upload image'}`)
        }
      } catch (err: any) {
        console.error('Upload error', err)
        alert(`Variant image upload failed: ${err.message || 'Network error'}`)
      }
    }
    setForm({...form, variants: newV})
    setUploadingVariantImg(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (!form.title.trim()) {
      alert('Please enter a product title.')
      setLoading(false)
      return
    }

    const cleanPrice = parseFloat(form.price)
    if (isNaN(cleanPrice) || cleanPrice < 0) {
      alert('Please enter a valid price for the product.')
      setLoading(false)
      return
    }

    const cleanSku = form.sku && form.sku.trim() ? form.sku.trim() : undefined

    try {
      const subImagesMap: Record<string, string> = {
        'Shirt': 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80',
        'Saree': 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
        'Pant': 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=80',
        'Vesti': 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800&q=80',
        'Cocopeat Bricks': 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&q=80',
        'Cocopeat Powder': 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800&q=80',
        'Coconut': 'https://images.unsplash.com/photo-1525607551316-4a8e16d1f9ba?w=800&q=80',
        'Coconut Oil': 'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=800&q=80',
        'Coconut Scrubber': 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&q=80',
      }

      let finalImages = form.images.filter(Boolean)
      const validSub = form.subcategory?.trim() || (form.category === 'clothes' ? 'Shirt' : 'Cocopeat Bricks')
      if (finalImages.length === 0) {
        const fallback = subImagesMap[validSub] || (form.category === 'clothes' ? subImagesMap['Shirt'] : subImagesMap['Cocopeat Bricks'])
        finalImages = [fallback]
      }

      const payload = {
        title: form.title.trim(),
        category: form.category,
        subcategory: validSub,
        description: form.description?.trim() || undefined,
        careUsage: form.careUsage?.trim() || undefined,
        slug: slugify(form.title),
        price: cleanPrice,
        mrp: form.mrp && !isNaN(parseFloat(form.mrp)) ? parseFloat(form.mrp) : undefined,
        cost: form.cost && !isNaN(parseFloat(form.cost)) ? parseFloat(form.cost) : undefined,
        stock: !isNaN(parseInt(form.stock)) ? parseInt(form.stock) : 0,
        sku: cleanSku,
        seoTitle: form.seoTitle?.trim() || undefined,
        seoDesc: form.seoDesc?.trim() || undefined,
        isBestseller: Boolean(form.isBestseller),
        isFeatured: Boolean(form.isFeatured),
        isActive: Boolean(form.isActive),
        images: finalImages,
        variants: form.variants.filter(v => Object.values(v).some(Boolean)),
        specs: Object.fromEntries(form.specs.filter(s => s.key && s.value).map(s => [s.key, s.value])),
      }
      const res = await fetch('/api/products', { 
        method: 'POST', 
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload) 
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Server error occurred while saving product')
      }
      window.location.href = '/admin/products'
    } catch (err: any) {
      console.error(err)
      alert(`Failed to create product: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-32">
      {/* Top Banner Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-purple-700 bg-white/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-gray-200 shadow-sm transition-all hover:-translate-x-0.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Catalog</span>
        </Link>
        <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-3 py-1.5 rounded-2xl border border-purple-200/50">
          New Catalog Entry
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Basic Information */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-8 shadow-sm shadow-purple-950/5 space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-10 h-10 rounded-2xl saree-gradient text-white flex items-center justify-center shadow-md shadow-fuchsia-600/20">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-gray-900">Basic Information</h2>
              <p className="text-xs text-gray-500">Provide title, primary category, and customer description</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                Product Title *
              </label>
              <input
                required
                placeholder="e.g. Kanchipuram Pure Silk Saree or Cocopeat 5kg Block"
                value={form.title}
                onChange={e => setForm({...form, title: e.target.value})}
                className="input-field font-medium text-gray-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                  Primary Category *
                </label>
                <select
                  value={form.category}
                  onChange={e => {
                    const newCat = e.target.value
                    const defaultSub = newCat === 'clothes' ? 'Shirt' : 'Cocopeat Bricks'
                    setForm({ ...form, category: newCat, subcategory: defaultSub })
                  }}
                  className="input-field font-medium text-gray-900"
                >
                  <option value="clothes">👗 Clothes</option>
                  <option value="coconut_products">🥥 Coconut Products</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                  Subcategory *
                </label>
                <select
                  value={form.subcategory}
                  onChange={e => setForm({ ...form, subcategory: e.target.value })}
                  className="input-field font-medium text-gray-900"
                >
                  {form.category === 'clothes' ? (
                    <>
                      <option value="Shirt">👔 Shirt</option>
                      <option value="Saree">✨ Saree</option>
                      <option value="Pant">👖 Pant</option>
                      <option value="Vesti">🥻 Vesti</option>
                    </>
                  ) : (
                    <>
                      <option value="Cocopeat Bricks">🧱 Cocopeat Bricks</option>
                      <option value="Cocopeat Powder">🌱 Cocopeat Powder</option>
                      <option value="Coconut">🥥 Coconut</option>
                      <option value="Coconut Oil">🪔 Coconut Oil</option>
                      <option value="Coconut Scrubber">🧽 Coconut Scrubber</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                Description
              </label>
              <textarea
                placeholder="Describe fabric weave, texture, occasion wear, or agricultural/garden benefits..."
                value={form.description}
                onChange={e => setForm({...form, description: e.target.value})}
                rows={3}
                className="input-field resize-none text-sm text-gray-700"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                Care Instructions / Usage Guide
              </label>
              <textarea
                placeholder="e.g. Hand wash gently with cold water. Avoid harsh chemicals."
                value={form.careUsage}
                onChange={e => setForm({...form, careUsage: e.target.value})}
                rows={2}
                className="input-field resize-none text-sm text-gray-700"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Pricing & Inventory */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-8 shadow-sm shadow-purple-950/5 space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
              <span className="font-bold text-base">₹</span>
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-gray-900">Pricing & Inventory</h2>
              <p className="text-xs text-gray-500">Retail price, MRP discount reference, and stock quantity</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                Selling Price (₹) *
              </label>
              <input
                required
                type="number"
                placeholder="₹ Amount"
                value={form.price}
                onChange={e => setForm({...form, price: e.target.value})}
                className="input-field font-display font-bold text-lg text-purple-700"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                MRP (₹) <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <input
                type="number"
                placeholder="₹ Strike-through price"
                value={form.mrp}
                onChange={e => setForm({...form, mrp: e.target.value})}
                className="input-field font-medium text-gray-700"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                Stock Quantity *
              </label>
              <input
                required
                type="number"
                placeholder="Units available"
                value={form.stock}
                onChange={e => setForm({...form, stock: e.target.value})}
                className="input-field font-bold text-gray-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                SKU (Stock Keeping Unit)
              </label>
              <input
                placeholder="e.g. SAR-SILK-001"
                value={form.sku}
                onChange={e => setForm({...form, sku: e.target.value})}
                className="input-field font-mono text-sm uppercase"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                Cost Price (₹) <span className="text-gray-400 font-normal">(Private)</span>
              </label>
              <input
                type="number"
                placeholder="Internal unit cost"
                value={form.cost}
                onChange={e => setForm({...form, cost: e.target.value})}
                className="input-field text-sm"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Media Gallery */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-8 shadow-sm shadow-purple-950/5 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-pink-500 text-white flex items-center justify-center shadow-md shadow-pink-500/20">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-gray-900">Product Images</h2>
                <p className="text-xs text-gray-500">First image will be the primary catalog card cover</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowUrlInput(!showUrlInput)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-50 shadow-sm transition-all"
              >
                <LinkIcon className="w-3.5 h-3.5 text-purple-600" />
                <span>Paste Image URL</span>
              </button>

              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl saree-gradient text-white text-xs font-bold shadow-md shadow-fuchsia-600/20 hover:shadow-lg cursor-pointer transition-all hover:scale-105 active:scale-95">
                {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                <span>{uploadingImage ? 'Compressing & Uploading...' : 'Upload Photos'}</span>
                <input type="file" multiple accept="image/*" onChange={handleFileUpload} disabled={uploadingImage} className="hidden" />
              </label>
            </div>
          </div>

          {showUrlInput && (
            <div className="flex items-center gap-2 p-3 bg-purple-50/50 rounded-2xl border border-purple-100 animate-fadeIn">
              <input
                type="url"
                placeholder="https://example.com/image.jpg"
                value={customUrl}
                onChange={e => setCustomUrl(e.target.value)}
                className="input-field text-xs py-2 bg-white flex-1"
              />
              <button
                type="button"
                onClick={handleAddCustomUrl}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
              >
                Add URL
              </button>
            </div>
          )}

          {form.images.length === 0 ? (
            <div className="border-2 border-dashed border-purple-200/80 rounded-3xl p-10 text-center bg-purple-50/20">
              <ImageIcon className="w-12 h-12 text-purple-300 mx-auto mb-2" />
              <p className="font-semibold text-gray-700 text-sm">No images uploaded yet</p>
              <p className="text-xs text-gray-400 mt-1">Upload high resolution photos of this product.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {form.images.map((img, i) => (
                <div key={i} className="relative group aspect-square rounded-2xl overflow-hidden border-2 border-purple-100/80 shadow-md bg-gray-50">
                  <img src={img} alt={`Preview ${i + 1}`} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300" />
                  
                  {i === 0 && (
                    <div className="absolute top-2 left-2 px-2.5 py-1 bg-emerald-600/90 backdrop-blur-md text-white text-[10px] font-bold rounded-xl shadow-md z-10 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      <span>PRIMARY</span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2.5 gap-1.5">
                    {i !== 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const newImages = [...form.images]
                          const temp = newImages[0]
                          newImages[0] = newImages[i]
                          newImages[i] = temp
                          setForm({...form, images: newImages})
                        }}
                        className="w-full py-1.5 bg-white/20 hover:bg-white/40 text-white text-[10px] font-bold rounded-xl backdrop-blur-md transition-colors uppercase tracking-wider"
                      >
                        Set as Cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setForm({...form, images: form.images.filter((imgStr) => imgStr !== img)})}
                      className="flex items-center justify-center gap-1.5 w-full py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section 4: Variations */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-purple-100 p-6 sm:p-8 shadow-sm shadow-purple-950/5 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-purple-100 flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shadow-md shadow-purple-600/20">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-gray-900">Product Variations</h2>
                <p className="text-xs text-gray-500">Color options, sizes, pack weights (e.g. 5kg, 10kg, Pink Zari)</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setForm({...form, variants: [...form.variants, { label: '' }]})}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold border border-purple-200/80 transition-all hover:scale-105 active:scale-95"
            >
              <Plus className="w-4 h-4" /> Add Variation
            </button>
          </div>

          <div className="space-y-4">
            {form.variants.map((v: any, i: number) => (
              <div key={i} className="flex gap-4 items-start bg-purple-50/30 p-4 rounded-2xl border border-purple-100 flex-col sm:flex-row">
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  {(v.images || (v.image ? [v.image] : [])).map((img: string, imgIdx: number) => (
                    <div key={imgIdx} className="relative w-14 h-14 rounded-2xl border border-purple-200 overflow-hidden group flex-shrink-0 shadow-sm">
                      <img src={img} alt="Variant" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          const newV = [...form.variants]
                          if (newV[i].images) {
                            newV[i].images = newV[i].images.filter((_: any, idx: number) => idx !== imgIdx)
                          } else {
                            delete newV[i].image
                          }
                          setForm({...form, variants: newV})
                        }}
                        className="absolute inset-0 bg-rose-600/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ))}
                  <label className="relative w-14 h-14 rounded-2xl border-2 border-dashed border-purple-300 bg-white hover:bg-purple-50 flex items-center justify-center cursor-pointer overflow-hidden group flex-shrink-0 transition-colors" title="Upload variation image">
                    <Plus className="w-5 h-5 text-purple-400 group-hover:text-purple-600 transition-colors" />
                    {uploadingVariantImg === i && (
                      <div className="absolute inset-0 bg-white/90 flex items-center justify-center">
                        <Loader2 className="w-4 h-4 animate-spin text-purple-600" />
                      </div>
                    )}
                    <input type="file" accept="image/*" multiple onChange={(e) => handleVariantImageUpload(e, i)} className="hidden" />
                  </label>
                </div>

                <div className="flex-1 space-y-2.5 w-full">
                  <input
                    placeholder="Variation Title (e.g. Royal Maroon Zari, XXL, 10kg Block) *"
                    value={v.label || v.color || v.packSize || ''}
                    onChange={e => {
                      const newV = [...form.variants]
                      newV[i] = { ...v, label: e.target.value }
                      setForm({...form, variants: newV})
                    }}
                    className="input-field bg-white font-semibold text-sm"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      placeholder="Variant Price (₹)"
                      value={v.price || ''}
                      onChange={e => {
                        const newV = [...form.variants]
                        newV[i] = { ...v, price: Number(e.target.value) }
                        setForm({...form, variants: newV})
                      }}
                      className="input-field bg-white text-xs"
                      title="Custom price (leaves empty to inherit base price)"
                    />
                    <input
                      type="number"
                      placeholder="MRP (₹)"
                      value={v.mrp || ''}
                      onChange={e => {
                        const newV = [...form.variants]
                        newV[i] = { ...v, mrp: Number(e.target.value) }
                        setForm({...form, variants: newV})
                      }}
                      className="input-field bg-white text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Stock"
                      value={v.stock || ''}
                      onChange={e => {
                        const newV = [...form.variants]
                        newV[i] = { ...v, stock: Number(e.target.value) }
                        setForm({...form, variants: newV})
                      }}
                      className="input-field bg-white text-xs font-bold"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setForm({...form, variants: form.variants.filter((_: any, j: number) => j !== i)})}
                  className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-2xl transition-colors self-end sm:self-start mt-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: Technical Specifications */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-8 shadow-sm shadow-purple-950/5 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
                <ListFilter className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-gray-900">Product Specifications</h2>
                <p className="text-xs text-gray-500">Fabric details, weave type, expanded volume, weight, origin</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setForm({...form, specs: [...form.specs, { key: '', value: '' }]})}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all"
            >
              <Plus className="w-4 h-4" /> Add Specification
            </button>
          </div>

          <div className="space-y-3">
            {form.specs.map((s: any, i: number) => (
              <div key={i} className="flex gap-3 items-center bg-gray-50/80 p-2.5 rounded-2xl border border-gray-100">
                <input
                  placeholder="Feature (e.g. Fabric, Weight, Origin)"
                  value={s.key}
                  onChange={e => {
                    const newS = [...form.specs]
                    newS[i].key = e.target.value
                    setForm({...form, specs: newS})
                  }}
                  className="input-field bg-white w-1/3 text-xs font-semibold"
                />
                <input
                  placeholder="Detail (e.g. Pure Kanchipuram Silk, 75L Volume)"
                  value={s.value}
                  onChange={e => {
                    const newS = [...form.specs]
                    newS[i].value = e.target.value
                    setForm({...form, specs: newS})
                  }}
                  className="input-field bg-white w-2/3 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setForm({...form, specs: form.specs.filter((_: any, j: number) => j !== i)})}
                  className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 6: Visibility & Merchandising */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-8 shadow-sm shadow-purple-950/5 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-gray-900">Visibility & Merchandising</h2>
              <p className="text-xs text-gray-500">Configure catalog appearance and storefront spotlights</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
              form.isActive ? 'border-emerald-500 bg-emerald-50/40' : 'border-gray-200 bg-gray-50/50'
            }`}>
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={e => setForm({...form, isActive: e.target.checked})}
                className="w-5 h-5 rounded-lg text-emerald-600 focus:ring-emerald-500"
              />
              <div>
                <p className="font-bold text-xs text-gray-900">Active in Store</p>
                <p className="text-[11px] text-gray-500">Publish immediately to buyers</p>
              </div>
            </label>

            <label className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
              form.isBestseller ? 'border-amber-500 bg-amber-50/40' : 'border-gray-200 bg-gray-50/50'
            }`}>
              <input
                type="checkbox"
                checked={form.isBestseller}
                onChange={e => setForm({...form, isBestseller: e.target.checked})}
                className="w-5 h-5 rounded-lg text-amber-600 focus:ring-amber-500"
              />
              <div>
                <p className="font-bold text-xs text-gray-900 flex items-center gap-1">
                  <span>Bestseller</span>
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                </p>
                <p className="text-[11px] text-gray-500">Highlight in top recommendations</p>
              </div>
            </label>

            <label className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
              form.isFeatured ? 'border-purple-500 bg-purple-50/40' : 'border-gray-200 bg-gray-50/50'
            }`}>
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={e => setForm({...form, isFeatured: e.target.checked})}
                className="w-5 h-5 rounded-lg text-purple-600 focus:ring-purple-500"
              />
              <div>
                <p className="font-bold text-xs text-gray-900 flex items-center gap-1">
                  <span>Featured</span>
                  <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                </p>
                <p className="text-[11px] text-gray-500">Spotlight on category banner</p>
              </div>
            </label>
          </div>
        </div>

        {/* Floating Action Bar */}
        <div className="fixed bottom-4 left-0 right-0 lg:left-64 z-40 px-4 pointer-events-none">
          <div className="pointer-events-auto max-w-4xl mx-auto p-3.5 bg-white/95 backdrop-blur-2xl border border-white/80 rounded-3xl shadow-2xl shadow-purple-950/20 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2.5 border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 font-bold rounded-2xl text-xs sm:text-sm transition-all"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-8 py-2.5 saree-gradient text-white font-bold rounded-2xl text-xs sm:text-sm shadow-lg shadow-fuchsia-600/30 hover:shadow-xl hover:shadow-fuchsia-600/40 transition-all hover:scale-105 active:scale-95 flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Publishing Product...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>PUBLISH PRODUCT</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
