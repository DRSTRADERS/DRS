import { getServerSession } from 'next-auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { resolveServerAdminContext } from '@/lib/adminAuth'
import { requiredPermissionForAdminPath, type StaffPermission } from '@/lib/staffAccess'
import AdminSidebar from '@/components/admin/AdminSidebar'
import AdminHeader from '@/components/admin/AdminHeader'

function firstAllowedAdminRoute(permissions: StaffPermission[]): string | null {
  if (permissions.includes('orders')) return '/admin/orders'
  if (permissions.includes('products')) return '/admin/products'
  if (permissions.includes('coupons')) return '/admin/coupons'
  if (permissions.includes('banners')) return '/admin/banners'
  if (permissions.includes('gst')) return '/admin/gst-reports'
  if (permissions.includes('alerts')) return '/admin/whatsapp'
  if (permissions.includes('dashboard')) return '/admin'
  return null
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  const ctx = await resolveServerAdminContext()

  if (!ctx.authorized) {
    if (session?.user) {
      redirect('/admin/login?error=AccessRevoked')
    }
    redirect('/admin/login')
  }

  const pathname = headers().get('x-admin-pathname') || ''
  if (ctx.role === 'worker' && pathname) {
    const required = requiredPermissionForAdminPath(pathname)
    if (required === 'owner_only') {
      const fallback = firstAllowedAdminRoute(ctx.permissions) || '/admin'
      redirect(fallback)
    }
    if (required && !ctx.permissions.includes(required)) {
      const fallback = firstAllowedAdminRoute(ctx.permissions)
      if (!fallback) redirect('/admin/login?error=AccessRevoked')
      if (fallback !== pathname) redirect(fallback)
    }
  }

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-slate-50 via-[#fdf4ff]/40 to-[#fffbeb]/40 flex print:bg-white print:block relative">
      {/* Subtle ambient decorative gradient orbs */}
      <div className="hidden md:block fixed top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-purple-200/25 via-pink-200/20 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="hidden lg:block fixed bottom-0 left-64 w-[400px] h-[400px] bg-gradient-to-tr from-amber-100/30 via-emerald-100/20 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Sidebar */}
      <div className="print:hidden">
        <AdminSidebar
          adminEmail={ctx.email}
          adminName={ctx.name}
          userRole={ctx.role === 'worker' ? 'worker' : 'admin'}
          designation={ctx.designation}
          permissions={ctx.permissions}
        />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 ml-0 lg:ml-64 p-3.5 sm:p-6 lg:p-8 min-h-[100dvh] print:ml-0 print:p-0 print:min-h-0 pt-[72px] lg:pt-8 transition-all">
        <div className="max-w-7xl mx-auto">
          <AdminHeader
            adminEmail={ctx.email}
            userRole={ctx.role === 'worker' ? 'worker' : 'admin'}
            designation={ctx.designation}
            permissions={ctx.permissions}
          />
          {children}
        </div>
      </main>
    </div>
  )
}
