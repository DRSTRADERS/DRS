'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { 
  Loader2, 
  Save, 
  Trash2, 
  Plus, 
  ArrowLeft, 
  Sparkles, 
  Package, 
  Image as ImageIcon, 
  Layers, 
  ListFilter, 
  Flame, 
  Eye, 
  Check, 
  AlertTriangle,
  Link as LinkIcon
} from 'lucide-react'
import Link from 'next/link'
import { parseJSON } from '@/lib/utils'
import { compressImage } from '@/lib/imageCompressor'
import { saveProductSafely } from '@/lib/saveProduct'

export default function EditProductPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const routeParams = useParams()
  const productId = (routeParams?.id as string) || params?.id

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [form, setForm] = useState<any>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [customUrl, setCustomUrl] = useState('')

  const handleAddCustomUrl = () => {
    if (!customUrl.trim()) return
    setForm({ ...form, images: [...(form.images || []), customUrl.trim()] })
    setCustomUrl('')
    setShowUrlInput(false)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return
    setUploadingImage(true)
    const newImages = [...(form.images || []).filter(Boolean)]
    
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
        const data = await res.json().catch(() => ({}))
        if (res.ok && data.url) {
          newImages.push(data.url)
        } else {
          alert(`Image upload error: ${res.status === 413 ? 'Image file is too large (max ~3 MB).' : (data?.error || 'Failed to upload image')}`)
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
        const data = await res.json().catch(() => ({}))
        if (res.ok && data.url) {
          newV[index].images.push(data.url)
        } else {
          alert(`Variant image error: ${res.status === 413 ? 'Image file is too large (max ~3 MB).' : (data?.error || 'Failed to upload image')}`)
        }
      } catch (err: any) {
        console.error('Upload error', err)
        alert(`Variant image upload failed: ${err.message || 'Network error'}`)
      }
    }
    setForm({...form, variants: newV})
    setUploadingVariantImg(null)
  }

  useEffect(() => {
    if (!productId) return
    const idToFetch = decodeURIComponent(productId).trim()
    setLoading(true)
    setError(null)

    fetch(`/api/products/${encodeURIComponent(idToFetch)}`)
      .then(async (r) => {
        const data = await r.json()
        if (!r.ok || !data.product) {
          throw new Error(data?.error || 'Product not found')
        }
        const product = data.product

        const normCat = 'saree'
        const rawSub = (product.subcategory || '').toLowerCase()
        let normSub = 'Saree'
        if (rawSub.includes('kanchi')) normSub = 'Kanchipuram Silk'
        else if (rawSub.includes('banaras') || rawSub.includes('katan')) normSub = 'Banarasi Silk'
        else if (rawSub.includes('kubera') || rawSub.includes('pattu')) normSub = 'Kubera Pattu'
        else if (rawSub.includes('linen') || rawSub.includes('cotton')) normSub = 'Linen & Cotton'

        const specsObj = parseJSON<Record<string, string>>(product.specs, {})
        const mainColorEntry = Object.entries(specsObj).find(([k]) =>
          ['colour', 'color', 'main colour'].includes(k.toLowerCase().trim())
        )
        const mainFabricEntry = Object.entries(specsObj).find(([k]) =>
          ['fabric', 'material', 'main fabric'].includes(k.toLowerCase().trim())
        )
        const extraSpecs = Object.entries(specsObj)
          .filter(([k]) => !['colour', 'color', 'main colour', 'fabric', 'material', 'main fabric'].includes(k.toLowerCase().trim()))
          .map(([k, v]) => ({ key: k, value: v }))

        setForm({
          ...product,
          category: normCat,
          subcategory: normSub,
          images: parseJSON<string[]>(product.images, []),
          variants: parseJSON(product.variants, []),
          mainColor: mainColorEntry ? String(mainColorEntry[1] || '') : '',
          mainFabric: mainFabricEntry ? String(mainFabricEntry[1] || '') : '',
          specs: extraSpecs,
          price: product.price?.toString() || '0',
          mrp: product.mrp?.toString() || '',
          cost: product.cost?.toString() || '',
          stock: (product.stock ?? 0).toString(),
        })
      })
      .catch((err: any) => {
        console.error('Error fetching product:', err)
        setError(err.message || 'Unable to load product')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [productId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const mergedSpecs: Record<string, string> = {}
    if (form.mainColor?.trim()) mergedSpecs['Colour'] = form.mainColor.trim()
    if (form.mainFabric?.trim()) mergedSpecs['Fabric'] = form.mainFabric.trim()
    for (const s of (form.specs || [])) {
      const k = (s.key || '').trim()
      const v = (s.value || '').trim()
      if (!k || !v) continue
      const lower = k.toLowerCase()
      if (mergedSpecs['Colour'] && (lower === 'colour' || lower === 'color' || lower === 'main colour')) continue
      if (mergedSpecs['Fabric'] && (lower === 'fabric' || lower === 'material' || lower === 'main fabric')) continue
      mergedSpecs[k] = v
    }

    const payload = {
      title: form.title,
      description: form.description || '',
      category: form.category,
      subcategory: form.subcategory || '',
      careUsage: form.careUsage || '',
      price: parseFloat(form.price) || 0,
      mrp: form.mrp ? parseFloat(form.mrp) : null,
      cost: form.cost ? parseFloat(form.cost) : null,
      stock: parseInt(form.stock) || 0,
      sku: form.sku?.trim() || null,
      isActive: Boolean(form.isActive),
      isBestseller: Boolean(form.isBestseller),
      isFeatured: Boolean(form.isFeatured),
      images: (form.images || []).filter(Boolean),
      variants: (form.variants || []).filter((v: any) => Object.values(v).some(Boolean)),
      specs: mergedSpecs,
    }
    try {
      const targetId = form?.id || productId
      await saveProductSafely('update', payload, targetId)
      window.location.href = '/admin/products'
    } catch (err: any) {
      console.error('Submit error:', err)
      alert(`Failed to update product: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-80 gap-4">
        <div className="w-14 h-14 rounded-3xl saree-gradient p-0.5 flex items-center justify-center animate-spin shadow-lg shadow-fuchsia-600/30">
          <div className="w-full h-full bg-white rounded-[22px] flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-purple-600 animate-spin" />
          </div>
        </div>
        <p className="text-sm font-semibold text-gray-600">Retrieving Product Details...</p>
      </div>
    )
  }

  if (error || !form) {
    return (
      <div className="max-w-lg mx-auto my-12 p-8 bg-white/90 backdrop-blur-2xl rounded-3xl border border-red-100 shadow-2xl text-center">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-4 font-bold text-2xl shadow-inner border border-red-100">
          !
        </div>
        <h2 className="text-xl font-display font-bold text-gray-900 mb-2">Could Not Load Product</h2>
        <p className="text-sm text-gray-600 mb-3 font-medium">
          {error?.includes('identifier:') ? error : `${error || 'Product does not exist or has been removed.'}`}
        </p>
        <p className="text-xs text-gray-400 mb-6 break-all">
          Identifier: <code className="bg-gray-100 px-2 py-1 rounded text-gray-700 font-mono text-xs">{productId}</code>
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-2xl text-sm transition-colors"
          >
            Retry
          </button>
          <Link href="/admin/products" className="btn-primary inline-flex items-center justify-center gap-2 text-sm px-6 py-2.5 rounded-2xl">
            <ArrowLeft className="w-4 h-4" /> Back to Products
          </Link>
        </div>
      </div>
    )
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
          <span>Back to Products</span>
        </Link>

        {form.slug && (
          <Link
            href={`/products/${form.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 hover:text-purple-900 bg-purple-50 px-3.5 py-2 rounded-2xl border border-purple-200/60 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview in Store ↗</span>
          </Link>
        )}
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
              <p className="text-xs text-gray-500">Title, category classification, and product overview</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                Product Title *
              </label>
              <input
                required
                placeholder="e.g. Kanchipuram Pure Silk Saree or Pink Kubera Pattu Saree"
                value={form.title}
                onChange={e => setForm({...form, title: e.target.value})}
                className="input-field font-medium text-gray-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                  Category *
                </label>
                <select
                  value={form.category || 'saree'}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                  className="input-field font-medium text-gray-900"
                >
                  <option value="saree">✨ Saree</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                  Weave Collection *
                </label>
                <select
                  value={form.subcategory || 'Saree'}
                  onChange={e => setForm({ ...form, subcategory: e.target.value })}
                  className="input-field font-medium text-gray-900"
                >
                  <option value="Saree">✨ Signature Silk Saree</option>
                  <option value="Kanchipuram Silk">👑 Kanchipuram Silk</option>
                  <option value="Banarasi Silk">🪷 Banarasi Silk</option>
                  <option value="Kubera Pattu">🌟 Kubera Pattu</option>
                  <option value="Linen & Cotton">🧵 Linen &amp; Cotton</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                Product Description
              </label>
              <textarea
                placeholder="Detailed description of silk fabric, zari border weave, pallu motifs, and occasion wear..."
                value={form.description || ''}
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
                placeholder="e.g. Dry clean only. Store wrapped in muslin cloth."
                value={form.careUsage || ''}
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
              <p className="text-xs text-gray-500">Retail price, maximum retail price (MRP), cost and stock count</p>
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
                value={form.price}
                onChange={e => setForm({...form, price: e.target.value})}
                className="input-field font-display font-bold text-lg text-purple-700"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                MRP (₹) <span className="text-gray-400 font-normal">(For discount tag)</span>
              </label>
              <input
                type="number"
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
                value={form.sku || ''}
                onChange={e => setForm({...form, sku: e.target.value})}
                className="input-field font-mono text-sm uppercase"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5 block">
                Cost Price (₹) <span className="text-gray-400 font-normal">(Private/Internal)</span>
              </label>
              <input
                type="number"
                placeholder="Optional internal cost"
                value={form.cost}
                onChange={e => setForm({...form, cost: e.target.value})}
                className="input-field text-sm"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Product Gallery */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-8 shadow-sm shadow-purple-950/5 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-pink-500 text-white flex items-center justify-center shadow-md shadow-pink-500/20">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-gray-900">Product Images</h2>
                <p className="text-xs text-gray-500">First image will be showcased as the primary catalog cover</p>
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

          {(!form.images || form.images.length === 0 || (form.images.length === 1 && !form.images[0])) ? (
            <div className="border-2 border-dashed border-purple-200/80 rounded-3xl p-10 text-center bg-purple-50/20">
              <ImageIcon className="w-12 h-12 text-purple-300 mx-auto mb-2" />
              <p className="font-semibold text-gray-700 text-sm">No images uploaded yet</p>
              <p className="text-xs text-gray-400 mt-1">Upload high quality silk and designer saree photos to showcase to buyers.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {form.images.filter(Boolean).map((img: string, i: number) => (
                <div key={i} className="relative group aspect-square rounded-2xl overflow-hidden border-2 border-purple-100/80 shadow-md bg-gray-50">
                  <img src={img} alt={`Product ${i + 1}`} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300" />
                  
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
                      onClick={() => setForm({...form, images: form.images.filter((_: string, idx: number) => idx !== i)})}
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
                <p className="text-xs text-gray-500">Saree color shades, border weaves, or blouse combinations (e.g. Ruby Maroon Gold Zari, Royal Blue Silver Zari)</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setForm({...form, variants: [...form.variants, { label: '', color: '', fabric: '' }]})}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold border border-purple-200/80 transition-all hover:scale-105 active:scale-95"
            >
              <Plus className="w-4 h-4" /> Add Variation
            </button>
          </div>

          {/* Main Saree Variation Details (Default Option) */}
          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Main Saree Variation Details
              </span>
              <p className="text-[11px] text-amber-800/80 mt-0.5">
                Shown as the primary option on the product page (e.g. Beige colour &amp; Pure Linen Cotton fabric)
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1 block">
                  Main Colour / Shade
                </label>
                <input
                  placeholder="e.g. Beige, Ruby Maroon, Pastel Pink"
                  value={form.mainColor || ''}
                  onChange={e => setForm({ ...form, mainColor: e.target.value })}
                  className="input-field bg-white text-sm font-medium"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1 block">
                  Main Fabric / Material
                </label>
                <input
                  placeholder="e.g. Pure Kanchipuram Silk, Linen Cotton"
                  value={form.mainFabric || ''}
                  onChange={e => setForm({ ...form, mainFabric: e.target.value })}
                  className="input-field bg-white text-sm font-medium"
                />
              </div>
            </div>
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
                    placeholder="Variation Title (e.g. Ruby Maroon Gold Zari, Emerald Green) *"
                    value={v.label || v.color || v.packSize || ''}
                    onChange={e => {
                      const newV = [...form.variants]
                      newV[i] = { ...v, label: e.target.value }
                      setForm({...form, variants: newV})
                    }}
                    className="input-field bg-white font-semibold text-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      placeholder="Colour (e.g. Emerald Green)"
                      value={v.color || ''}
                      onChange={e => {
                        const newV = [...form.variants]
                        newV[i] = { ...v, color: e.target.value }
                        setForm({...form, variants: newV})
                      }}
                      className="input-field bg-white text-xs"
                    />
                    <input
                      placeholder="Fabric (optional override, e.g. Soft Silk)"
                      value={v.fabric || ''}
                      onChange={e => {
                        const newV = [...form.variants]
                        newV[i] = { ...v, fabric: e.target.value }
                        setForm({...form, variants: newV})
                      }}
                      className="input-field bg-white text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      placeholder="Variant Price (₹)"
                      value={v.price && v.price > 0 ? v.price : ''}
                      onChange={e => {
                        const raw = e.target.value.trim()
                        const newV = [...form.variants]
                        newV[i] = { ...v, price: raw === '' ? undefined : Number(raw) }
                        setForm({...form, variants: newV})
                      }}
                      className="input-field bg-white text-xs"
                      title="Custom price (leave empty to inherit base price)"
                    />
                    <input
                      type="number"
                      placeholder="MRP (₹)"
                      value={v.mrp && v.mrp > 0 ? v.mrp : ''}
                      onChange={e => {
                        const raw = e.target.value.trim()
                        const newV = [...form.variants]
                        newV[i] = { ...v, mrp: raw === '' ? undefined : Number(raw) }
                        setForm({...form, variants: newV})
                      }}
                      className="input-field bg-white text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Stock"
                      value={v.stock ?? ''}
                      onChange={e => {
                        const raw = e.target.value.trim()
                        const newV = [...form.variants]
                        newV[i] = { ...v, stock: raw === '' ? undefined : Number(raw) }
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
            {form.variants.length === 0 && (
              <p className="text-xs text-purple-600/70 text-center py-4 font-medium bg-purple-50/20 rounded-2xl border border-dashed border-purple-200">
                Single standard product (No variations). Click &quot;Add Variation&quot; to offer multiple colors or sizes.
              </p>
            )}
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
                  placeholder="Detail (e.g. Pure Kanchipuram Silk, 6.2m with unstitched blouse)"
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

        {/* Section 6: Visibility & Merchandising Flags */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-8 shadow-sm shadow-purple-950/5 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-gray-900">Visibility & Merchandising</h2>
              <p className="text-xs text-gray-500">Configure how and where this item appears to customers</p>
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
                <p className="text-[11px] text-gray-500">Visible to customer buyers</p>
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
                <p className="text-[11px] text-gray-500">Featured in bestseller carousel</p>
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
                <p className="text-[11px] text-gray-500">Highlighted on category landing</p>
              </div>
            </label>
          </div>
        </div>

        {/* Floating Dock Action Bar */}
        <div className="fixed bottom-4 left-0 right-0 lg:left-64 z-40 px-4 pointer-events-none">
          <div className="pointer-events-auto max-w-4xl mx-auto p-3.5 bg-white/95 backdrop-blur-2xl border border-white/80 rounded-3xl shadow-2xl shadow-purple-950/20 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setDeleteError(null)
                setShowDeleteModal(true)
              }}
              className="px-5 py-2.5 border border-rose-200 text-rose-600 bg-rose-50 hover:bg-rose-100 font-bold rounded-2xl text-xs sm:text-sm flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Product</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-5 py-2.5 border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 font-bold rounded-2xl text-xs sm:text-sm transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 sm:px-8 py-2.5 saree-gradient text-white font-bold rounded-2xl text-xs sm:text-sm shadow-lg shadow-fuchsia-600/30 hover:shadow-xl hover:shadow-fuchsia-600/40 transition-all hover:scale-105 active:scale-95 flex items-center gap-2 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>SAVE CHANGES</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-sm w-full shadow-2xl border border-gray-100 text-left animate-scaleIn">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-gray-900 mb-1">Delete Product Permanently?</h3>
            <p className="text-xs text-gray-500 mb-4 leading-relaxed">
              This will completely remove <span className="font-bold text-gray-800">&ldquo;{form.title}&rdquo;</span> from your catalog and website.
            </p>
            {deleteError && (
              <div className="p-3 mb-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-600 font-semibold">
                {deleteError}
              </div>
            )}
            <div className="flex gap-2.5 justify-end">
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => {
                  setShowDeleteModal(false)
                  setDeleteError(null)
                }}
                className="px-4 py-2.5 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-2xl transition-colors"
              >
                Keep Product
              </button>
              <button
                type="button"
                disabled={deleteLoading}
                onClick={async () => {
                  setDeleteLoading(true)
                  setDeleteError(null)
                  try {
                    const targetId = form?.id || productId
                    const res = await fetch(`/api/products/${encodeURIComponent(targetId)}`, {
                      method: 'DELETE',
                      credentials: 'include',
                      headers: { 'Content-Type': 'application/json' },
                    })
                    const data = await res.json().catch(() => ({}))
                    if (!res.ok) throw new Error(data.error || 'Failed to delete product')
                    window.location.href = '/admin/products'
                  } catch (err: any) {
                    setDeleteError(err.message || 'Failed to delete product')
                    setDeleteLoading(false)
                  }
                }}
                className="px-5 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-2xl transition-colors flex items-center gap-2 shadow-lg shadow-rose-600/30"
              >
                {deleteLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Yes, Delete</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
