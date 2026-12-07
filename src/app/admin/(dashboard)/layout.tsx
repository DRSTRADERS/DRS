import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import AdminSidebar from '@/components/admin/AdminSidebar'
import AdminHeader from '@/components/admin/AdminHeader'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') redirect('/admin/login')

  const adminEmail = session.user?.email || ''
  const adminName = session.user?.name || 'Admin Account'

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-slate-50 via-[#fdf4ff]/40 to-[#fffbeb]/40 flex print:bg-white print:block relative">
      {/* Subtle ambient decorative gradient orbs */}
      <div className="hidden md:block fixed top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-purple-200/25 via-pink-200/20 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="hidden lg:block fixed bottom-0 left-64 w-[400px] h-[400px] bg-gradient-to-tr from-amber-100/30 via-emerald-100/20 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Sidebar */}
      <div className="print:hidden">
        <AdminSidebar adminEmail={adminEmail} adminName={adminName} />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 ml-0 lg:ml-64 p-3.5 sm:p-6 lg:p-8 min-h-[100dvh] print:ml-0 print:p-0 print:min-h-0 pt-[72px] lg:pt-8 transition-all">
        <div className="max-w-7xl mx-auto">
          <AdminHeader adminEmail={adminEmail} />
          {children}
        </div>
      </main>
    </div>
  )
}
