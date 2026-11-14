export interface Product {
  id: string
  title: string
  slug: string
  category: 'saree' | 'cocopeat' | 'clothes' | 'coconut_products' | string
  subcategory?: string
  description?: string
  specs?: Record<string, string>
  careUsage?: string
  price: number
  mrp?: number
  cost?: number
  sku?: string
  stock: number
  images: string[]
  variants?: Variant[]
  tags?: string[]
  seoTitle?: string
  seoDesc?: string
  rating: number
  reviewCount: number
  isBestseller: boolean
  isFeatured: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Variant {
  label?: string
  color?: string
  pattern?: string
  packSize?: string
  grade?: string
  price?: number
  mrp?: number
  stock?: number
  images?: string[]
  image?: string
  isBase?: boolean
  [key: string]: any
}

export interface CartItem {
  productId: string
  title: string
  price: number
  image: string
  variant?: Variant
  quantity: number
  slug: string
  category: string
}

export interface Order {
  id: string
  orderNumber: string
  customerName: string
  customerPhone: string
  customerEmail?: string
  shippingAddr: ShippingAddress
  items: OrderItem[]
  subtotal: number
  shippingFee: number
  discount: number
  gstAmount: number
  total: number
  couponCode?: string
  paymentMode: 'razorpay' | 'cod'
  paymentStatus: 'pending' | 'paid' | 'failed'
  status: OrderStatus
  courierName?: string
  trackingNumber?: string
  statusHistory: OrderStatusHistory[]
  createdAt: string
  updatedAt: string
}

export type OrderStatus = 
  | 'placed'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'

export interface OrderItem {
  id: string
  productId: string
  title: string
  image?: string
  variant?: string
  price: number
  quantity: number
  total: number
}

export interface ShippingAddress {
  name: string
  phone: string
  line1: string
  line2?: string
  city: string
  state: string
  pincode: string
  landmark?: string
}

export interface OrderStatusHistory {
  id: string
  status: OrderStatus
  note?: string
  createdAt: string
}

export interface Banner {
  id: string
  type: 'hero' | 'category'
  title?: string
  subtitle?: string
  image: string
  link?: string
  ctaText?: string
  order: number
  isActive: boolean
}

export interface SiteSettings {
  phone: string
  whatsapp: string
  email: string
  instagram: string
  location: string
  gst_number: string
  shipping_standard_days: string
  shipping_express_days: string
  shipping_free_above: string
  shipping_standard_fee: string
  shipping_express_fee: string
  cod_enabled: string
  razorpay_mode: string
  whatsapp_notifications_enabled: string
  whatsapp_owner_number: string
  return_days: string
  about_text: string
  [key: string]: string
}
