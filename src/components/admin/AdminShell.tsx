'use client'

import { usePathname } from 'next/navigation'
import AdminSidebar from './AdminSidebar'
import AdminHeader from './AdminHeader'
import AdminCommandPalette from './AdminCommandPalette'
import { AdminThemeProvider, useAdminTheme } from './AdminThemeContext'
import type { StaffPermission } from '@/lib/staffPermissions'

interface AdminShellProps {
  adminEmail: string
  adminName: string
  userRole: 'admin' | 'worker'
  designation: string
  permissions: StaffPermission[]
  children: React.ReactNode
}

function AdminShellInner({
  adminEmail,
  adminName,
  userRole,
  designation,
  permissions,
  children,
}: AdminShellProps) {
  const pathname = usePathname()
  const { theme } = useAdminTheme()
  const isLabelView = Boolean(pathname?.endsWith('/label'))

  if (isLabelView) {
    return (
      <div className="min-h-[100dvh] bg-slate-100 print:bg-white print:min-h-0">
        {children}
      </div>
    )
  }

  const isDark = theme === 'dark'

  return (
    <div
      data-admin-theme={theme}
      className={`min-h-[100dvh] flex print:bg-white print:block relative transition-colors duration-300 ${
        isDark
          ? 'bg-gradient-to-br from-[#120410] via-[#1B0718] to-[#0B030D] text-stone-100'
          : 'bg-gradient-to-br from-slate-50 via-[#fdf4ff]/40 to-[#fffbeb]/40'
      }`}
    >
      {/* Subtle ambient decorative gradient orbs */}
      <div
        className={`hidden md:block fixed top-0 right-0 w-[520px] h-[520px] rounded-full blur-3xl pointer-events-none -z-10 print:hidden ${
          isDark
            ? 'bg-gradient-to-bl from-[#5A0E32]/35 via-amber-500/10 to-transparent'
            : 'bg-gradient-to-bl from-purple-200/25 via-pink-200/20 to-transparent'
        }`}
      />
      <div
        className={`hidden lg:block fixed bottom-0 left-64 w-[420px] h-[420px] rounded-full blur-3xl pointer-events-none -z-10 print:hidden ${
          isDark
            ? 'bg-gradient-to-tr from-amber-500/15 via-fuchsia-900/25 to-transparent'
            : 'bg-gradient-to-tr from-amber-100/30 via-emerald-100/20 to-transparent'
        }`}
      />

      {/* Sidebar */}
      <div className="print:hidden">
        <AdminSidebar
          adminEmail={adminEmail}
          adminName={adminName}
          userRole={userRole}
          designation={designation}
          permissions={permissions}
        />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 ml-0 lg:ml-64 p-3.5 sm:p-6 lg:p-8 min-h-[100dvh] print:ml-0 print:p-0 print:min-h-0 pt-[72px] lg:pt-8 transition-all">
        <div className="max-w-7xl mx-auto">
          <div className="print:hidden">
            <AdminHeader
              adminEmail={adminEmail}
              userRole={userRole}
              designation={designation}
              permissions={permissions}
            />
          </div>
          {children}
        </div>
      </main>

      <div className="print:hidden">
        <AdminCommandPalette userRole={userRole} permissions={permissions} />
      </div>
    </div>
  )
}

export default function AdminShell(props: AdminShellProps) {
  return (
    <AdminThemeProvider>
      <AdminShellInner {...props} />
    </AdminThemeProvider>
  )
}
