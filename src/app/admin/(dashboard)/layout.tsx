import { getServerSession } from 'next-auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { resolveServerAdminContext } from '@/lib/adminAuth'
import { requiredPermissionForAdminPath, type StaffPermission } from '@/lib/staffAccess'
import AdminShell from '@/components/admin/AdminShell'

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
    <AdminShell
      adminEmail={ctx.email}
      adminName={ctx.name}
      userRole={ctx.role === 'worker' ? 'worker' : 'admin'}
      designation={ctx.designation}
      permissions={ctx.permissions}
    >
      {children}
    </AdminShell>
  )
}
