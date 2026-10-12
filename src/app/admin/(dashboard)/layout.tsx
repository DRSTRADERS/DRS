import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import AdminSidebar from '@/components/admin/AdminSidebar'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') redirect('/admin/login')

  return (
    <div className="min-h-screen bg-gray-50 flex print:bg-white print:block">
      <div className="print:hidden">
        <AdminSidebar />
      </div>
      <main className="flex-1 ml-0 lg:ml-64 p-4 sm:p-6 lg:p-8 min-h-screen print:ml-0 print:p-0 print:min-h-0">
        {children}
      </main>
    </div>
  )
}
