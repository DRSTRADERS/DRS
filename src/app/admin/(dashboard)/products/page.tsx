import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus, Edit, Eye, Package } from 'lucide-react'
import { formatPrice, parseJSON } from '@/lib/utils'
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

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Products ({products.length})</h1>
        <Link href="/admin/products/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Product
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-4">
        {[{ label: 'All', value: '' }, { label: '👗 Clothes', value: 'clothes' }, { label: '🥥 Coconut Products', value: 'coconut_products' }].map(f => (
          <a key={f.value} href={f.value ? `/admin/products?category=${f.value}` : '/admin/products'}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              (category || '') === f.value ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}>{f.label}</a>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-4 font-medium text-gray-600">Product</th>
                <th className="text-left p-4 font-medium text-gray-600">Category</th>
                <th className="text-left p-4 font-medium text-gray-600">Price</th>
                <th className="text-left p-4 font-medium text-gray-600">Stock</th>
                <th className="text-left p-4 font-medium text-gray-600">Status</th>
                <th className="text-left p-4 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.map(product => {
                const images = parseJSON<string[]>(product.images, [])
                return (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                          {images[0] && <img src={images[0]} alt={product.title} className="w-full h-full object-cover" />}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 line-clamp-1">{product.title}</div>
                          <div className="text-xs text-gray-500">{product.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${ (product.category === 'saree' || product.category === 'clothes') ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700' }`}>{product.category === 'saree' ? 'Clothes' : product.category === 'cocopeat' ? 'Coconut Products' : product.category.replace('_', ' ')}</span></td>
                    <td className="p-4"><div className="font-medium">{formatPrice(product.price)}</div>{product.mrp && <div className="text-xs text-gray-400 line-through">{formatPrice(product.mrp)}</div>}</td>
                    <td className="p-4"><span className={product.stock < 5 ? 'text-red-600 font-bold' : product.stock < 20 ? 'text-orange-600 font-medium' : 'text-gray-900'}>{product.stock}</span></td>
                    <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${ product.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700' }`}>{product.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Link href={`/products/${product.slug}`} className="p-1.5 rounded-lg hover:bg-gray-100"><Eye className="w-4 h-4 text-gray-500" /></Link>
                        <Link href={`/admin/products/${product.id}/edit`} className="p-1.5 rounded-lg hover:bg-brand-50"><Edit className="w-4 h-4 text-brand-600" /></Link>
                        <DeleteProductBtn id={product.id} />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
