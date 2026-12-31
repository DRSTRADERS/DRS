'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import { 
  LayoutDashboard, 
  Package, 
  ShoppingBag, 
  Image as ImageIcon, 
  Settings, 
  MessageSquare, 
  LogOut, 
  X, 
  Menu, 
  ExternalLink, 
  Sparkles,
  ShieldCheck,
  ChevronRight,
  FileSpreadsheet,
  Tag,
  Users
} from 'lucide-react'
import { useState } from 'react'
import type { StaffPermission } from '@/lib/staffPermissions'

interface AdminNavItem {
  href: string
  label: string
  icon: any
  badge?: string
  permission?: StaffPermission
  ownerOnly?: boolean
}

const navItems: AdminNavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, badge: 'Overview', permission: 'dashboard' },
  { href: '/admin/products', label: 'Product Catalog', icon: Package, badge: 'Inventory', permission: 'products' },
  { href: '/admin/orders', label: 'Customer Orders', icon: ShoppingBag, badge: 'Live', permission: 'orders' },
  { href: '/admin/gst-reports', label: 'GST Reports', icon: FileSpreadsheet, badge: 'GSTR-1/3B', permission: 'gst' },
  { href: '/admin/coupons', label: 'Coupons & Discounts', icon: Tag, badge: 'Offers', permission: 'coupons' },
  { href: '/admin/banners', label: 'Hero Banners', icon: ImageIcon, permission: 'banners' },
  { href: '/admin/whatsapp', label: 'Alerts & Messages', icon: MessageSquare, badge: 'Multi-Channel', permission: 'alerts' },
  { href: '/admin/workers', label: 'Worker Access', icon: Users, badge: 'Staff Portal', ownerOnly: true },
  { href: '/admin/settings', label: 'Store Settings', icon: Settings, ownerOnly: true },
]

interface AdminSidebarProps {
  adminEmail?: string
  adminName?: string
  userRole?: 'admin' | 'worker'
  designation?: string
  permissions?: StaffPermission[]
}

export default function AdminSidebar({
  adminEmail,
  adminName,
  userRole = 'admin',
  designation,
  permissions = [],
}: AdminSidebarProps) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)

  const displayEmail = session?.user?.email || adminEmail || 'Signed in'
  const displayName = adminName || session?.user?.name || (userRole === 'worker' ? 'Staff Member' : 'Admin Account')
  const visibleNavItems = navItems.filter((item) => {
    if (userRole !== 'worker') return true
    if (item.ownerOnly) return false
    if (!item.permission) return true
    return permissions.includes(item.permission)
  })
  const consoleSubtitle =
    userRole === 'worker' ? designation || 'Staff Console' : 'Executive Console'
  const initials = (displayName || displayEmail || 'AD')
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'AD'

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#1b0b24] via-[#12071a] to-[#0a030f] text-gray-200 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-purple-900/30 bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="relative group">
            <div className="w-11 h-11 rounded-2xl saree-gradient p-0.5 shadow-lg shadow-fuchsia-600/30 flex items-center justify-center">
              <div className="w-full h-full bg-[#1b0b24] rounded-[14px] flex items-center justify-center overflow-hidden">
                <img src="/logo.jpg" alt="DRS TRADERS" className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#1b0b24] rounded-full" title="Admin Active" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-base tracking-wide text-white leading-tight truncate">DRS TRADERS</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            </div>
            <p className="text-[11px] font-medium text-purple-300/70 tracking-wider uppercase truncate">
              {consoleSubtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-purple-300/50">
          {userRole === 'worker' ? 'Authorized Modules' : 'Management'}
        </div>
        {visibleNavItems.map(({ href, label, icon: Icon, badge }) => {
          const isActive = pathname === href || (href !== '/admin' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={`group relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl text-[13px] font-medium transition-all duration-200 ${
                isActive
                  ? 'saree-gradient text-white shadow-lg shadow-fuchsia-600/25 font-semibold translate-x-1'
                  : 'text-gray-300 hover:text-white hover:bg-white/[0.06] hover:translate-x-0.5'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className={`p-1.5 rounded-xl shrink-0 transition-colors ${
                  isActive ? 'bg-white/20 text-white' : 'bg-white/[0.04] text-purple-300 group-hover:text-white group-hover:bg-white/10'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="truncate">{label}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {badge && (
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                    isActive 
                      ? 'bg-black/25 text-white/90 border border-white/20' 
                      : 'bg-purple-950/60 text-purple-300 border border-purple-800/40 group-hover:border-purple-600/50'
                  }`}>
                    {badge}
                  </span>
                )}
                <ChevronRight className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                  isActive ? 'text-white translate-x-0.5' : 'text-gray-600 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5'
                }`} />
              </div>
            </Link>
          )
        })}

        {/* Live Customer Store Card */}
        <div className="pt-4 px-1">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-950/40 via-purple-900/20 to-amber-950/20 border border-purple-500/20 shadow-inner">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-purple-200 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live Storefront
              </span>
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Customer View</span>
            </div>
            <p className="text-[11px] text-gray-400 mb-3 leading-relaxed">
              Preview your products, categories, and shopping flow just like your buyers.
            </p>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 transition-all shadow-sm group"
            >
              <span>Visit Customer Store</span>
              <ExternalLink className="w-3.5 h-3.5 text-purple-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Admin User & Sign Out Footer */}
      <div className="p-4 border-t border-purple-900/30 bg-black/20">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-amber-500 flex items-center justify-center text-white font-bold text-xs shadow-md flex-shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white leading-tight flex items-center gap-1 truncate">
                <span className="truncate">{displayName}</span>
                <ShieldCheck className="w-3 h-3 text-emerald-400 flex-shrink-0" />
              </p>
              <p
                className="text-[11px] text-purple-200/80 leading-none mt-1 truncate max-w-[165px]"
                title={displayEmail}
              >
                {displayEmail}
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => signOut({ callbackUrl: '/admin/login' })}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:text-white bg-red-950/20 hover:bg-red-600/80 border border-red-900/30 hover:border-red-500 w-full transition-all duration-200"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out of Console</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile top trigger bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-[#1b0b24]/95 backdrop-blur-md border-b border-purple-900/30 px-4 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl saree-gradient p-0.5">
            <div className="w-full h-full bg-[#1b0b24] rounded-[10px] flex items-center justify-center overflow-hidden">
              <img src="/logo.jpg" alt="DRS TRADERS" className="w-full h-full object-cover" />
            </div>
          </div>
          <div>
            <div className="font-display font-bold text-sm text-white leading-tight">DRS TRADERS</div>
            <div className="text-[10px] text-purple-300">Admin Console</div>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors border border-white/10"
          aria-label="Open Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 border-r border-purple-900/30 flex-col z-40 shadow-2xl">
        <SidebarContent />
      </aside>

      {/* Mobile Modal Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fadeIn" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-[#1b0b24] shadow-2xl border-r border-purple-900/40 transform transition-transform animate-slideUp">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white bg-white/10 rounded-xl transition-colors z-10"
              aria-label="Close Navigation Menu"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  )
}
