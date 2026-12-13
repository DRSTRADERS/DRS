export type StaffPermission =
  | 'dashboard'
  | 'orders'
  | 'products'
  | 'coupons'
  | 'banners'
  | 'gst'
  | 'alerts'

export interface StaffPermissionMeta {
  key: StaffPermission
  label: string
  description: string
}

export const STAFF_PERMISSIONS_META: StaffPermissionMeta[] = [
  { key: 'dashboard', label: 'Dashboard', description: 'View sales summary and store KPIs' },
  { key: 'orders', label: 'Customer Orders', description: 'Manage orders, tracking & dispatch' },
  { key: 'products', label: 'Product Catalog', description: 'Add, edit products & upload saree photos' },
  { key: 'coupons', label: 'Coupons & Discounts', description: 'Manage promotional coupon codes' },
  { key: 'banners', label: 'Hero Banners', description: 'Update storefront banners & promos' },
  { key: 'gst', label: 'GST Reports', description: 'View and export GSTR-1 / GSTR-3B reports' },
  { key: 'alerts', label: 'Alerts & Messages', description: 'Send WhatsApp & email order updates' },
]

export const ALL_STAFF_PERMISSIONS: StaffPermission[] = STAFF_PERMISSIONS_META.map((p) => p.key)

export const DEFAULT_WORKER_PERMISSIONS: StaffPermission[] = ['dashboard', 'orders', 'products']

export const STAFF_ROLE_PRESETS: Array<{
  label: string
  designation: string
  permissions: StaffPermission[]
}> = [
  {
    label: 'Order & Dispatch Staff',
    designation: 'Order & Dispatch Staff',
    permissions: ['dashboard', 'orders', 'alerts'],
  },
  {
    label: 'Catalog & Saree Uploader',
    designation: 'Catalog Manager',
    permissions: ['dashboard', 'products', 'banners'],
  },
  {
    label: 'Billing & Accounts',
    designation: 'Accounts & GST',
    permissions: ['dashboard', 'orders', 'gst', 'coupons'],
  },
  {
    label: 'Operations Manager',
    designation: 'Store Manager',
    permissions: [...ALL_STAFF_PERMISSIONS],
  },
]

export interface WorkerAccessEntry {
  email: string
  name: string
  designation: string
  permissions: StaffPermission[]
  isActive: boolean
  addedBy?: string
  createdAt: string
  updatedAt: string
}

export function sanitizePermissions(input: unknown): StaffPermission[] {
  if (!Array.isArray(input)) return [...DEFAULT_WORKER_PERMISSIONS]
  const valid = new Set<StaffPermission>(ALL_STAFF_PERMISSIONS)
  const filtered = Array.from(
    new Set(
      input.filter((item): item is StaffPermission => typeof item === 'string' && valid.has(item as StaffPermission))
    )
  )
  return filtered.length > 0 ? filtered : ['dashboard']
}

export function requiredPermissionForAdminPath(
  pathname: string
): StaffPermission | 'owner_only' | null {
  if (!pathname.startsWith('/admin') || pathname === '/admin/login') return null
  if (pathname.startsWith('/admin/workers') || pathname.startsWith('/admin/settings')) {
    return 'owner_only'
  }
  if (pathname.startsWith('/admin/products')) return 'products'
  if (pathname.startsWith('/admin/orders')) return 'orders'
  if (pathname.startsWith('/admin/gst-reports')) return 'gst'
  if (pathname.startsWith('/admin/coupons')) return 'coupons'
  if (pathname.startsWith('/admin/banners')) return 'banners'
  if (pathname.startsWith('/admin/whatsapp')) return 'alerts'
  if (pathname === '/admin') return 'dashboard'
  return 'dashboard'
}
