'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { 
  Plus, 
  Edit, 
  Eye, 
  Package, 
  Trash2, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  AlertTriangle,
  Sparkles,
  RefreshCw,
  ExternalLink
} from 'lucide-react'
import { formatPrice, parseJSON, getDiscountPercent } from '@/lib/utils'
import { normalizeClothesSubcategory, normalizeCoconutSubcategory } from '@/lib/constants'

interface ProductItem {
  id: string
  title: string
  slug: string
  category: string
  subcategory?: string | null
  price: number
  mrp?: number | null
  sku?: string | null
  stock: number
  isActive: boolean
  isBestseller: boolean
  isFeatured: boolean
  images: string
  createdAt: any
}

interface Props {
  initialProducts: ProductItem[]
  totalCount: number
  activeCount: number
  lowStockCount: number
  initialCategory?: string
}

export default function AdminProductsClient({
  initialProducts,
  totalCount,
  activeCount,
  lowStockCount,
  initialCategory = '',
}: Props) {
  const router = useRouter()
  const [products, setProducts] = useState<ProductItem[]>(initialProducts)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory)
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('')
  
  // Deletion modal state
  const [deletingProduct, setDeletingProduct] = useState<ProductItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 4000)
  }

  // Filter products by search and category
  const filteredProducts = products.filter((p) => {
    const matchesCategory = !selectedCategory
      ? true
      : selectedCategory === 'clothes'
      ? p.category === 'clothes' || p.category === 'saree'
      : selectedCategory === 'coconut_products'
      ? p.category === 'coconut_products' || p.category === 'cocopeat'
      : p.category === selectedCategory

    const matchesSubcategory = !selectedSubcategory
      ? true
      : selectedCategory === 'clothes' || p.category === 'clothes' || p.category === 'saree'
      ? normalizeClothesSubcategory(p.subcategory || '') === normalizeClothesSubcategory(selectedSubcategory)
      : normalizeCoconutSubcategory(p.subcategory || '') === normalizeCoconutSubcategory(selectedSubcategory)

    const matchesSearch = !search.trim()
      ? true
      : p.title.toLowerCase().includes(search.toLowerCase()) ||
        (p.sku && p.sku.toLowerCase().includes(search.toLowerCase())) ||
        (p.subcategory && p.subcategory.toLowerCase().includes(search.toLowerCase()))

    return matchesCategory && matchesSubcategory && matchesSearch
  })

  // Permanent Delete Execution
  const handleConfirmDelete = async () => {
    if (!deletingProduct) return
    const target = deletingProduct
    setIsDeleting(true)
    setDeleteError(null)

    try {
      const res = await fetch(`/api/products/${target.id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete product from database')
      }

      // Optimistic removal from table
      setProducts((prev) => prev.filter((item) => item.id !== target.id))
      setDeletingProduct(null)
      showToast(`Product "${target.title}" permanently deleted.`)
      
      // Refresh Next.js server components in background
      router.refresh()
    } catch (err: any) {
      console.error('Delete product error:', err)
      setDeleteError(err.message || 'Error deleting product. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 p-4 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-2xl flex items-center gap-2 animate-scale-in border border-white/20">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header & Primary Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-100/70 px-2.5 py-0.5 rounded-full">
              Inventory Management
            </span>
            <span className="text-xs text-stone-500 font-medium">
              ({products.length} products listed)
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Catalog & Products
          </h2>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl saree-gradient text-white font-bold text-xs shadow-lg shadow-fuchsia-600/25 hover:shadow-xl hover:shadow-fuchsia-600/35 hover:-translate-y-0.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Category Pills & Live Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white/80 backdrop-blur-xl p-3 rounded-3xl border border-stone-200/80 shadow-xs">
        
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0" style={{ scrollbarWidth: 'none' }}>
          {[
            { label: 'All Catalog', value: '', count: products.length },
            { label: '👗 Clothes', value: 'clothes' },
            { label: '🥥 Coconut Products', value: 'coconut_products' },
          ].map((tab) => {
            const isSelected = selectedCategory === tab.value
            return (
              <button
                key={tab.value}
                onClick={() => {
                  setSelectedCategory(tab.value)
                  setSelectedSubcategory('')
                }}
                className={`flex-shrink-0 px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  isSelected
                    ? 'saree-gradient text-white shadow-md shadow-fuchsia-600/20'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Live Search Omnibar */}
        <div className="relative min-w-[240px] sm:min-w-[280px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, SKU, or subcategory..."
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-2xl text-xs font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Subcategory Secondary Quick Filter Bar */}
      {selectedCategory && (
        <div className="flex items-center gap-2 overflow-x-auto px-1 py-1 no-scrollbar" style={{ scrollbarWidth: 'none' }}>
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 pl-1">Subcategory:</span>
          {(selectedCategory === 'clothes'
            ? [
                { label: 'All Clothes', value: '' },
                { label: '👔 Shirt', value: 'shirt' },
                { label: '✨ Saree', value: 'saree' },
                { label: '👖 Pant', value: 'pant' },
                { label: '🥻 Vesti', value: 'vesti' },
              ]
            : [
                { label: 'All Coconut', value: '' },
                { label: '🧱 Cocopeat Bricks', value: 'cocopeat-bricks' },
                { label: '🌱 Cocopeat Powder', value: 'cocopeat-powder' },
                { label: '🥥 Coconut', value: 'coconut' },
                { label: '🪔 Coconut Oil', value: 'coconut-oil' },
                { label: '🧽 Coconut Scrubber', value: 'coconut-scrubber' },
              ]
          ).map((sub) => {
            const isSubSelected = selectedSubcategory === sub.value
            return (
              <button
                key={sub.value}
                onClick={() => setSelectedSubcategory(sub.value)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  isSubSelected
                    ? selectedCategory === 'clothes'
                      ? 'bg-purple-900 text-white shadow-sm'
                      : 'bg-emerald-800 text-white shadow-sm'
                    : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
                }`}
              >
                {sub.label}
              </button>
            )
          })}
        </div>
      )}

      {/* Metric Counters */}
      <div className="flex items-center gap-3 text-xs font-semibold text-stone-600 px-1">
        <span className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-2xl border border-emerald-200/80">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{products.filter(p => p.isActive).length} Active Online</span>
        </span>
        <span className="flex items-center gap-1.5 text-amber-700 bg-amber-50 px-3 py-1.5 rounded-2xl border border-amber-200/80">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{products.filter(p => p.stock <= 5 && p.stock > 0).length} Low Stock</span>
        </span>
      </div>

      {/* Products Table */}
      <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-stone-200/90 shadow-xl shadow-stone-900/5 overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center px-4">
            <div className="w-16 h-16 rounded-3xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 opacity-60" />
            </div>
            <h3 className="font-serif font-bold text-lg text-stone-900 mb-1">
              No products found
            </h3>
            <p className="text-xs sm:text-sm text-stone-500 max-w-sm mx-auto mb-6">
              {search 
                ? `No products match "${search}". Try searching another keyword.`
                : selectedCategory 
                ? `No products listed under this category filter.` 
                : `Your store catalog is currently empty.`}
            </p>
            <Link
              href="/admin/products/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl saree-gradient text-white font-bold text-xs shadow-md shadow-fuchsia-600/20 hover:shadow-lg transition-all"
            >
              <Plus className="w-4 h-4" /> Add Product Now
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-stone-50/80 text-[11px] font-bold text-stone-500 uppercase tracking-wider border-b border-stone-200/80">
                  <th className="p-4 sm:p-5 font-semibold">Product Title & SKU</th>
                  <th className="p-4 sm:p-5 font-semibold">Category</th>
                  <th className="p-4 sm:p-5 font-semibold">Price & MRP</th>
                  <th className="p-4 sm:p-5 font-semibold">Stock</th>
                  <th className="p-4 sm:p-5 font-semibold">Status</th>
                  <th className="p-4 sm:p-5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredProducts.map((product) => {
                  const images = parseJSON<string[]>(product.images, [])
                  const isClothes = product.category === 'saree' || product.category === 'clothes'
                  const discount = product.mrp ? getDiscountPercent(product.price, product.mrp) : 0

                  return (
                    <tr key={product.id} className="hover:bg-purple-50/20 transition-colors group">
                      
                      {/* Title & Thumbnail */}
                      <td className="p-4 sm:p-5">
                        <div className="flex items-center gap-3.5">
                          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 flex-shrink-0 shadow-xs relative group-hover:scale-105 transition-transform">
                            {images[0] ? (
                              <img src={images[0]} alt={product.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-stone-300 font-bold text-xs">
                                DRS
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 max-w-xs sm:max-w-sm">
                            <div className="flex items-center gap-1.5 flex-wrap mb-1">
                              <span className="font-semibold text-stone-900 text-xs sm:text-sm line-clamp-1 group-hover:text-purple-700 transition-colors">
                                {product.title}
                              </span>
                              {product.isBestseller && (
                                <span className="px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-700 border border-amber-500/20 text-[9px] font-bold">
                                  🔥 Bestseller
                                </span>
                              )}
                              {product.isFeatured && (
                                <span className="px-1.5 py-0.5 rounded-md bg-purple-500/10 text-purple-700 border border-purple-500/20 text-[9px] font-bold">
                                  ✨ Featured
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-stone-400 font-mono">
                              <span>SKU: {product.sku || 'N/A'}</span>
                              <span>·</span>
                              <span className="text-[11px] text-stone-400 truncate max-w-[120px]">/{product.slug}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category & Subcategory */}
                      <td className="p-4 sm:p-5">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                          isClothes
                            ? 'bg-purple-100/80 text-purple-900 border border-purple-200/60'
                            : 'bg-emerald-100/80 text-emerald-900 border border-emerald-200/60'
                        }`}>
                          {isClothes ? '👗 ' : '🥥 '}
                          {product.subcategory || (isClothes ? 'Clothes' : 'Coconut Products')}
                        </span>
                      </td>

                      {/* Price & MRP */}
                      <td className="p-4 sm:p-5">
                        <div className="font-serif font-bold text-base text-stone-900">
                          {formatPrice(product.price)}
                        </div>
                        {product.mrp && product.mrp > product.price && (
                          <div className="flex items-center gap-1.5 text-xs text-stone-400">
                            <span className="line-through">{formatPrice(product.mrp)}</span>
                            {discount > 0 && (
                              <span className="text-emerald-700 font-bold text-[10px]">
                                {discount}% off
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Stock */}
                      <td className="p-4 sm:p-5">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${
                            product.stock === 0 ? 'bg-rose-500' :
                            product.stock <= 5 ? 'bg-amber-500 animate-pulse' :
                            'bg-emerald-500'
                          }`} />
                          <span className={`text-xs font-bold ${
                            product.stock === 0 ? 'text-rose-600' :
                            product.stock <= 5 ? 'text-amber-600' :
                            'text-stone-700'
                          }`}>
                            {product.stock === 0 ? 'Out of Stock' : `${product.stock} in stock`}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="p-4 sm:p-5">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          product.isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-stone-100 text-stone-600 border border-stone-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${product.isActive ? 'bg-emerald-500' : 'bg-stone-400'}`} />
                          {product.isActive ? 'Active' : 'Draft'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-4 sm:p-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/products/${product.slug}`}
                            target="_blank"
                            title="Preview in Store"
                            className="p-2 rounded-xl text-stone-500 hover:text-purple-700 hover:bg-purple-50 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>

                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            title="Edit Product"
                            className="p-2 rounded-xl text-purple-600 hover:text-purple-800 hover:bg-purple-100/60 transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>

                          {/* Workable Delete Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError(null)
                              setDeletingProduct(product)
                            }}
                            title="Delete Product"
                            className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CONFIRM DELETE MODAL */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-100 transform transition-all text-left space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-stone-900 font-serif">
                Delete Product Listing?
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                Are you sure you want to permanently delete this product from both your admin catalog and the customer store?
              </p>
            </div>

            {/* Target Product Summary */}
            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-stone-200 flex-shrink-0">
                {parseJSON<string[]>(deletingProduct.images, [])[0] ? (
                  <img
                    src={parseJSON<string[]>(deletingProduct.images, [])[0]}
                    alt={deletingProduct.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-bold text-stone-400">
                    DRS
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-xs text-stone-900 truncate">
                  {deletingProduct.title}
                </p>
                <p className="text-[11px] text-stone-500">
                  {formatPrice(deletingProduct.price)} · Category: {deletingProduct.category}
                </p>
              </div>
            </div>

            {deleteError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 font-medium">
                {deleteError}
              </div>
            )}

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  setDeletingProduct(null)
                  setDeleteError(null)
                }}
                className="px-5 py-2.5 text-xs font-bold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-2xl transition-colors disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-2xl transition-all flex items-center gap-2 shadow-md shadow-rose-600/30 disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Permanently</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
