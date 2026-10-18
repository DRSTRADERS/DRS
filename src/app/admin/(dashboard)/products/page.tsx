import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus, Edit, Eye, Package, Sparkles, Tag, AlertCircle, CheckCircle2 } from 'lucide-react'
import { formatPrice, parseJSON, getDiscountPercent } from '@/lib/utils'
import DeleteProductBtn from '@/components/admin/DeleteProductBtn'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminProductsPage({ searchParams }: { searchParams: Record<string, string> }) {
  const category = searchParams.category
  const where: any = {}
  if (category === 'clothes' || category === 'saree') {
    where.category = { in: ['clothes', 'saree'] }
  } else if (category === 'coconut_products' || category === 'cocopeat') {
    where.category = { in: ['coconut_products', 'cocopeat'] }
  } else if (category) {
    where.category = category
  }

  const [products, totalCount, activeCount, lowStockCount] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.count({ where: { stock: { lte: 5 }, isActive: true } }),
  ])

  const filterTabs = [
    { label: 'All Catalog', value: '', count: totalCount },
    { label: '👗 Clothes & Sarees', value: 'clothes' },
    { label: '🥥 Coconut Products', value: 'coconut_products' },
  ]

  return (
    <div className="space-y-6">
      {/* Header & Metric Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-100/70 px-2.5 py-0.5 rounded-full">
              Inventory System
            </span>
            <span className="text-xs text-gray-500 font-medium">({products.length} products listed)</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">
            Products & Catalog
          </h2>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl saree-gradient text-white font-bold text-sm shadow-lg shadow-fuchsia-600/25 hover:shadow-xl hover:shadow-fuchsia-600/35 hover:-translate-y-0.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Category Pills & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/70 backdrop-blur-xl p-2.5 rounded-3xl border border-white/80 shadow-sm shadow-purple-950/5">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0" style={{ scrollbarWidth: 'none' }}>
          {filterTabs.map((tab) => {
            const isSelected = (category || '') === tab.value
            return (
              <Link
                key={tab.value}
                href={tab.value ? `/admin/products?category=${tab.value}` : '/admin/products'}
                className={`flex-shrink-0 px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  isSelected
                    ? 'saree-gradient text-white shadow-md shadow-fuchsia-600/20'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/70'
                }`}
              >
                {tab.label}
              </Link>
            )
          })}
        </div>

        <div className="hidden sm:flex items-center gap-2 px-2 text-xs font-semibold text-gray-500">
          <span className="flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-100">
            <CheckCircle2 className="w-3.5 h-3.5" /> {activeCount} Active
          </span>
          {lowStockCount > 0 && (
            <span className="flex items-center gap-1 text-amber-700 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-100">
              <AlertCircle className="w-3.5 h-3.5" /> {lowStockCount} Low Stock
            </span>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 shadow-xl shadow-purple-950/5 overflow-hidden">
        {products.length === 0 ? (
          <div className="py-20 text-center px-4">
            <div className="w-16 h-16 rounded-3xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 opacity-60" />
            </div>
            <h3 className="font-display font-bold text-lg text-gray-900 mb-1">No products found</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">
              {category ? `No products found under this category filter.` : `Your store catalog is currently empty.`}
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
                <tr className="bg-purple-50/40 text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4 sm:p-5 font-semibold">Product Title & SKU</th>
                  <th className="p-4 sm:p-5 font-semibold">Category</th>
                  <th className="p-4 sm:p-5 font-semibold">Price & MRP</th>
                  <th className="p-4 sm:p-5 font-semibold">Stock</th>
                  <th className="p-4 sm:p-5 font-semibold">Visibility</th>
                  <th className="p-4 sm:p-5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map((product) => {
                  const images = parseJSON<string[]>(product.images, [])
                  const isClothes = product.category === 'saree' || product.category === 'clothes'
                  const discount = product.mrp ? getDiscountPercent(product.price, product.mrp) : 0

                  return (
                    <tr key={product.id} className="hover:bg-purple-50/20 transition-colors group">
                      <td className="p-4 sm:p-5">
                        <div className="flex items-center gap-3.5">
                          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-gray-100 border border-gray-200/80 flex-shrink-0 shadow-sm relative group-hover:scale-105 transition-transform">
                            {images[0] ? (
                              <img src={images[0]} alt={product.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-300 font-bold text-xs">
                                DRS
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 max-w-xs sm:max-w-sm">
                            <div className="flex items-center gap-1.5 flex-wrap mb-1">
                              <span className="font-semibold text-gray-900 text-sm line-clamp-1 group-hover:text-purple-700 transition-colors">
                                {product.title}
                              </span>
                              {product.isBestseller && (
                                <span className="px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-700 border border-amber-500/20 text-[10px] font-bold">
                                  🔥 Bestseller
                                </span>
                              )}
                              {product.isFeatured && (
                                <span className="px-1.5 py-0.5 rounded-md bg-purple-500/10 text-purple-700 border border-purple-500/20 text-[10px] font-bold">
                                  ✨ Featured
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-400 font-mono">
                              <span>SKU: {product.sku || 'N/A'}</span>
                              <span>·</span>
                              <span className="text-[11px] text-gray-400 truncate max-w-[120px]">/{product.slug}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 sm:p-5">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                          isClothes
                            ? 'bg-purple-100/70 text-purple-800 border border-purple-200/50'
                            : 'bg-emerald-100/70 text-emerald-800 border border-emerald-200/50'
                        }`}>
                          {isClothes ? '👗 ' : '🥥 '}
                          {product.subcategory || (isClothes ? 'Clothes' : 'Coconut Products')}
                        </span>
                      </td>

                      <td className="p-4 sm:p-5">
                        <div className="font-display font-bold text-base text-gray-900">
                          {formatPrice(product.price)}
                        </div>
                        {product.mrp && product.mrp > product.price && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-400">
                            <span className="line-through">{formatPrice(product.mrp)}</span>
                            {discount > 0 && (
                              <span className="text-emerald-600 font-bold text-[10px]">
                                {discount}% off
                              </span>
                            )}
                          </div>
                        )}
                      </td>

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
                            'text-gray-700'
                          }`}>
                            {product.stock === 0 ? 'Out of Stock' : `${product.stock} in stock`}
                          </span>
                        </div>
                      </td>

                      <td className="p-4 sm:p-5">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          product.isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-gray-100 text-gray-600 border border-gray-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${product.isActive ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                          {product.isActive ? 'Active' : 'Draft'}
                        </span>
                      </td>

                      <td className="p-4 sm:p-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/products/${product.slug}`}
                            target="_blank"
                            title="Preview in Store"
                            className="p-2 rounded-xl text-gray-500 hover:text-purple-700 hover:bg-purple-50 transition-colors"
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

                          <DeleteProductBtn id={product.id} />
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
    </div>
  )
}
