'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Loader2, Save, Trash2, Plus, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { parseJSON } from '@/lib/utils'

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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return
    setUploadingImage(true)
    const newImages = [...(form.images || []).filter(Boolean)]
    
    for (let i = 0; i < e.target.files.length; i++) {
      const file = e.target.files[i]
      const formData = new FormData()
      formData.append('file', file)
      try {
        const res = await fetch('/api/upload', { method: 'POST', body: formData })
        const data = await res.json()
        if (data.url) newImages.push(data.url)
      } catch (err) {
        console.error('Upload error', err)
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
      const formData = new FormData()
      formData.append('file', file)
      try {
        const res = await fetch('/api/upload', { method: 'POST', body: formData })
        const data = await res.json()
        if (data.url) newV[index].images.push(data.url)
      } catch (err) {
        console.error('Upload error', err)
      }
    }
    setForm({...form, variants: newV})
    setUploadingVariantImg(null)
  }

  useEffect(() => {
    if (!productId) return
    setLoading(true)
    setError(null)

    fetch(`/api/products/${productId}`)
      .then(async (r) => {
        const data = await r.json()
        if (!r.ok || !data.product) {
          throw new Error(data?.error || 'Product not found')
        }
        const product = data.product
        setForm({
          ...product,
          images: parseJSON<string[]>(product.images, []),
          variants: parseJSON(product.variants, []),
          specs: Object.entries(parseJSON<Record<string,string>>(product.specs, {})).map(([k, v]) => ({ key: k, value: v })),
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
      specs: Object.fromEntries((form.specs || []).filter((s: any) => s.key && s.value).map((s: any) => [s.key, s.value])),
    }
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || 'Failed to update product')
      }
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
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
        <span className="text-sm text-gray-500 font-medium">Loading product details...</span>
      </div>
    )
  }

  if (error || !form) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-white rounded-2xl border border-red-100 shadow-sm text-center">
        <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">!</div>
        <h2 className="text-lg font-bold text-gray-900 mb-1">Could Not Load Product</h2>
        <p className="text-sm text-gray-500 mb-4">{error || 'Product does not exist or has been removed.'}</p>
        <Link href="/admin/products" className="btn-secondary inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Product</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold">Basic Information</h2>
          <input required placeholder="Product Title *" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input-field" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="input-field">
              <option value="clothes">Clothes</option>
              <option value="coconut_products">Coconut Products</option>
              {form.category === 'saree' && <option value="saree">Saree (Legacy)</option>}
              {form.category === 'cocopeat' && <option value="cocopeat">Cocopeat (Legacy)</option>}
            </select>
            <input 
              placeholder={form.category === 'clothes' ? "Subcategory (e.g. Saree, Shirt, Pant, Vesti)" : "Subcategory (e.g. Cocopeat, Coconut Oil, Coconut Coir Scrubber)"} 
              value={form.subcategory || ''} 
              onChange={e => setForm({...form, subcategory: e.target.value})} 
              list="subcategory-suggestions"
              className="input-field" 
            />
            <datalist id="subcategory-suggestions">
              {form.category === 'clothes' ? (
                <>
                  <option value="Saree" />
                  <option value="Shirt" />
                  <option value="Pant" />
                  <option value="Vesti" />
                </>
              ) : (
                <>
                  <option value="Cocopeat" />
                  <option value="Coconut Oil" />
                  <option value="Coconut Coir Scrubber" />
                </>
              )}
            </datalist>
          </div>
          <textarea placeholder="Description" value={form.description || ''} onChange={e => setForm({...form, description: e.target.value})} rows={3} className="input-field resize-none" />
          <textarea placeholder="Care Instructions / Usage" value={form.careUsage || ''} onChange={e => setForm({...form, careUsage: e.target.value})} rows={2} className="input-field resize-none" />
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold">Pricing & Inventory</h2>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="text-xs text-gray-500 mb-1 block">Price *</label><input required type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="input-field" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">MRP</label><input type="number" value={form.mrp} onChange={e => setForm({...form, mrp: e.target.value})} className="input-field" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Stock</label><input type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} className="input-field" /></div>
          </div>
          <input placeholder="SKU" value={form.sku || ''} onChange={e => setForm({...form, sku: e.target.value})} className="input-field" />
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold flex items-center justify-between">
            Product Images
            <label className="btn-secondary text-sm px-4 py-2 cursor-pointer flex items-center gap-2">
              {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              {uploadingImage ? 'Uploading...' : 'Upload Images'}
              <input type="file" multiple accept="image/*" onChange={handleFileUpload} disabled={uploadingImage} className="hidden" />
            </label>
          </h2>
          {(!form.images || form.images.length === 0 || (form.images.length === 1 && !form.images[0])) ? (
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center text-gray-500">
              No images uploaded yet. Click "Upload Images" to select files from your device.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {form.images.filter(Boolean).map((img: string, i: number) => (
                <div key={i} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200">
                  <img src={img} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                  {i === 0 && <div className="absolute top-2 left-2 px-2 py-0.5 bg-green-500 text-white text-[10px] font-bold rounded shadow-sm z-10">MAIN IMAGE</div>}
                  <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/60 to-transparent flex flex-col gap-1">
                    {i !== 0 && (
                      <button type="button" onClick={() => {
                        const newImages = [...form.images]
                        const temp = newImages[0]
                        newImages[0] = newImages[i]
                        newImages[i] = temp
                        setForm({...form, images: newImages})
                      }} className="w-full py-1 bg-white/20 hover:bg-white/40 text-white text-[10px] font-bold rounded transition-colors uppercase tracking-wider backdrop-blur-sm">
                        Make Main
                      </button>
                    )}
                    <button type="button" onClick={() => setForm({...form, images: form.images.filter((imgStr: string) => imgStr !== img)})} 
                      className="flex items-center justify-center gap-1.5 w-full py-1.5 bg-red-500 text-white text-xs font-bold rounded shadow hover:bg-red-600 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6 space-y-4 bg-purple-50/50 border border-purple-100">
          <h2 className="font-semibold flex items-center justify-between text-purple-900">
            Product Variations (Size, Color, Pack)
            <button type="button" onClick={() => setForm({...form, variants: [...form.variants, { label: '' }]})} className="text-sm px-4 py-2 flex items-center gap-1.5 bg-white text-purple-700 border border-purple-200 hover:bg-purple-100 hover:border-purple-300 transition-all rounded-xl font-bold shadow-sm">
              <Plus className="w-4 h-4" /> Add Variation
            </button>
          </h2>
          <div className="space-y-3">
            {form.variants.map((v: any, i: number) => (
              <div key={i} className="flex gap-3 items-start bg-white p-3 rounded-xl border border-purple-100 shadow-sm flex-col sm:flex-row">
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  {(v.images || (v.image ? [v.image] : [])).map((img: string, imgIdx: number) => (
                    <div key={imgIdx} className="relative w-12 h-12 rounded-lg border border-purple-200 overflow-hidden group flex-shrink-0">
                      <img src={img} alt="Variant" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => {
                        const newV = [...form.variants]
                        if (newV[i].images) {
                          newV[i].images = newV[i].images.filter((_: any, idx: number) => idx !== imgIdx)
                        } else {
                          delete newV[i].image
                        }
                        setForm({...form, variants: newV})
                      }} className="absolute inset-0 bg-red-500/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ))}
                  <label className="relative w-12 h-12 rounded-lg border border-dashed border-purple-300 bg-purple-50 flex items-center justify-center cursor-pointer overflow-hidden group flex-shrink-0" title="Add images to variation">
                    <Plus className="w-4 h-4 text-purple-400 group-hover:text-purple-600 transition-colors" />
                    {uploadingVariantImg === i && <div className="absolute inset-0 bg-white/80 flex items-center justify-center"><Loader2 className="w-4 h-4 animate-spin text-purple-600" /></div>}
                    <input type="file" accept="image/*" multiple onChange={(e) => handleVariantImageUpload(e, i)} className="hidden" />
                  </label>
                </div>
                <div className="flex-1 space-y-2 w-full">
                  <input placeholder="Variation Name (e.g. XXL, Pink, 10kg) *" value={v.label || v.color || v.packSize || ''} onChange={e => {
                    const newV = [...form.variants];
                    newV[i] = { ...v, label: e.target.value };
                    setForm({...form, variants: newV});
                  }} className="input-field bg-gray-50 font-medium h-10 w-full" />
                  <div className="flex gap-2">
                    <input type="number" placeholder="Price (₹)" value={v.price || ''} onChange={e => {
                      const newV = [...form.variants];
                      newV[i] = { ...v, price: Number(e.target.value) };
                      setForm({...form, variants: newV});
                    }} className="input-field bg-gray-50 text-sm h-10 flex-1" title="Variant Price (leave empty to use main price)" />
                    <input type="number" placeholder="MRP (₹)" value={v.mrp || ''} onChange={e => {
                      const newV = [...form.variants];
                      newV[i] = { ...v, mrp: Number(e.target.value) };
                      setForm({...form, variants: newV});
                    }} className="input-field bg-gray-50 text-sm h-10 flex-1" title="Variant MRP" />
                    <input type="number" placeholder="Stock" value={v.stock || ''} onChange={e => {
                      const newV = [...form.variants];
                      newV[i] = { ...v, stock: Number(e.target.value) };
                      setForm({...form, variants: newV});
                    }} className="input-field bg-gray-50 text-sm h-10 flex-1" title="Variant Stock" />
                  </div>
                </div>
                <button type="button" onClick={() => setForm({...form, variants: form.variants.filter((_: any, j: number) => j !== i)})} className="p-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors h-10 self-end sm:self-start mt-1">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
            {form.variants.length === 0 && <p className="text-sm text-purple-500/70 text-center py-2 font-medium">No variations added. Product will be sold as a single standard item.</p>}
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold flex items-center justify-between">
            Specifications (Key-Value)
            <button type="button" onClick={() => setForm({...form, specs: [...form.specs, { key: '', value: '' }]})} className="btn-secondary text-sm px-3 py-1.5 flex items-center gap-1 bg-gray-50 rounded-lg font-medium">
              <Plus className="w-4 h-4" /> Add Spec
            </button>
          </h2>
          <div className="space-y-3">
            {form.specs.map((s: any, i: number) => (
              <div key={i} className="flex gap-3 items-center bg-gray-50 p-2 rounded-xl border border-gray-100">
                <input placeholder="Key (e.g. Fabric)" value={s.key} onChange={e => {
                  const newS = [...form.specs];
                  newS[i].key = e.target.value;
                  setForm({...form, specs: newS});
                }} className="input-field bg-white w-1/3" />
                <input placeholder="Value (e.g. Pure Silk)" value={s.value} onChange={e => {
                  const newS = [...form.specs];
                  newS[i].value = e.target.value;
                  setForm({...form, specs: newS});
                }} className="input-field bg-white w-2/3" />
                <button type="button" onClick={() => setForm({...form, specs: form.specs.filter((_: any, j: number) => j !== i)})} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold">Flags</h2>
          <div className="flex gap-4">
            {[['isActive','Active'],['isBestseller','Bestseller'],['isFeatured','Featured']].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form[key]} onChange={e => setForm({...form, [key]: e.target.checked})} />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex gap-4 mt-8 pb-32">
          <button 
            type="button" 
            onClick={() => {
              setDeleteError(null)
              setShowDeleteModal(true)
            }} 
            className="px-6 py-3 border-2 border-red-200 text-red-600 bg-red-50 hover:bg-red-100 font-bold rounded-xl w-1/4 flex items-center justify-center gap-2 transition-colors"
          >
            <Trash2 className="w-5 h-5" />
            <span className="hidden sm:inline">Delete</span>
          </button>
          <button type="button" onClick={() => router.back()} className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-bold rounded-xl w-1/4 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="px-6 py-3 bg-pink-600 text-white font-bold rounded-xl w-1/2 shadow-lg hover:bg-pink-700 transition-colors">
            {saving ? 'Saving...' : 'SAVE CHANGES'}
          </button>
        </div>
      </form>

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-gray-100 text-left">
            <h3 className="text-lg font-bold text-gray-900 mb-1">Delete Product?</h3>
            <p className="text-sm text-gray-600 mb-4">Are you sure you want to permanently delete this product? It will be removed from your catalog and website.</p>
            {deleteError && (
              <div className="p-3 mb-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 font-medium">
                {deleteError}
              </div>
            )}
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => {
                  setShowDeleteModal(false)
                  setDeleteError(null)
                }}
                className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteLoading}
                onClick={async () => {
                  setDeleteLoading(true)
                  setDeleteError(null)
                  try {
                    const res = await fetch(`/api/products/${productId}`, {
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
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors flex items-center gap-2"
              >
                {deleteLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Permanently</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
