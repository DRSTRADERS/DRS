'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ExternalLink, Mail, Plus, ShieldCheck } from 'lucide-react'
import type { StaffPermission } from '@/lib/staffPermissions'

interface AdminHeaderProps {
  adminEmail?: string
  userRole?: 'admin' | 'worker'
  designation?: string
  permissions?: StaffPermission[]
}

export default function AdminHeader({
  adminEmail,
  userRole = 'admin',
  designation,
  permissions = [],
}: AdminHeaderProps) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const loggedInEmail = session?.user?.email || adminEmail
  const canManageProducts = userRole !== 'worker' || permissions.includes('products')

  const getPageTitle = () => {
    if (pathname === '/admin') return 'Executive Dashboard'
    if (pathname.startsWith('/admin/products/new')) return 'Add New Product'
    if (pathname.includes('/edit')) return 'Edit Product Details'
    if (pathname.startsWith('/admin/products')) return 'Product Inventory & Catalog'
    if (pathname.startsWith('/admin/orders/')) return 'Order Full Details'
    if (pathname.startsWith('/admin/orders')) return 'Customer Orders'
    if (pathname.startsWith('/admin/gst-reports')) return 'GST Reports (GSTR-1 & GSTR-3B)'
    if (pathname.startsWith('/admin/coupons')) return 'Coupons & Discount Manager'
    if (pathname.startsWith('/admin/banners')) return 'Store Banners & Promotions'
    if (pathname.startsWith('/admin/whatsapp')) return 'WhatsApp Notifications'
    if (pathname.startsWith('/admin/workers')) return 'Worker Access Portal'
    if (pathname.startsWith('/admin/settings')) return 'Store Configuration'
    return 'Admin Management'
  }

  return (
    <header className="mb-6 lg:mb-8 bg-white/70 backdrop-blur-xl border border-white/80 rounded-3xl p-4 sm:p-5 shadow-sm shadow-purple-950/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="min-w-0 max-w-full">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 border border-purple-200/50 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Store Active
          </span>
          {loggedInEmail && (
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/70 inline-flex items-center gap-1.5 max-w-full truncate"
              title={`Logged in as ${loggedInEmail}`}
            >
              <Mail className="w-3 h-3 text-emerald-600 flex-shrink-0" />
              <span className="truncate">{loggedInEmail}</span>
            </span>
          )}
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200/70 inline-flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-amber-600 flex-shrink-0" />
            <span>{userRole === 'worker' ? designation || 'Store Staff' : 'Owner Admin'}</span>
          </span>
          <span className="text-xs text-gray-400 font-medium">· Salem, Tamil Nadu</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 via-purple-950 to-pink-900 bg-clip-text text-transparent">
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end flex-wrap">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold border border-gray-200 shadow-sm transition-all hover:shadow hover:-translate-y-0.5"
          title="Open customer storefront in a new tab"
        >
          <ExternalLink className="w-3.5 h-3.5 text-purple-600" />
          <span>Customer View</span>
        </Link>

        {canManageProducts && !pathname.startsWith('/admin/products/new') && (
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl saree-gradient text-white text-xs font-bold shadow-md shadow-fuchsia-600/20 hover:shadow-lg hover:shadow-fuchsia-600/30 hover:-translate-y-0.5 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Product</span>
          </Link>
        )}
      </div>
    </header>
  )
}
