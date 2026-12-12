import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CartItem } from '@/types'

function getVariantKey(variant?: any): string {
  if (!variant) return ''
  if (typeof variant === 'string') {
    try {
      const parsed = JSON.parse(variant)
      return getVariantKey(parsed)
    } catch {
      return variant.trim()
    }
  }
  if (typeof variant === 'object') {
    const keys = Object.keys(variant).sort()
    return keys.map((k) => `${k}:${String(variant[k])}`).join('|')
  }
  return String(variant)
}

interface CartStore {
  items: CartItem[]
  isOpen: boolean
  couponCode: string
  discount: number
  addItem: (item: CartItem, options?: { openDrawer?: boolean }) => void
  removeItem: (productId: string, variant?: any) => void
  updateQuantity: (productId: string, quantity: number, variant?: any) => void
  clearCart: () => void
  openCart: () => void
  closeCart: () => void
  toggleCart: () => void
  applyCoupon: (code: string, discount: number) => void
  removeCoupon: () => void
  getTotal: () => number
  getSubtotal: () => number
  getItemCount: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      couponCode: '',
      discount: 0,

      addItem: (item: CartItem, options?: { openDrawer?: boolean }) => {
        const shouldOpen = options?.openDrawer !== false
        set((state) => {
          const itemKey = getVariantKey(item.variant)
          const existingIndex = state.items.findIndex(
            (i) => i.productId === item.productId && getVariantKey(i.variant) === itemKey
          )
          if (existingIndex >= 0) {
            const newItems = [...state.items]
            newItems[existingIndex] = {
              ...newItems[existingIndex],
              quantity: newItems[existingIndex].quantity + (item.quantity || 1),
            }
            return { items: newItems, isOpen: shouldOpen }
          }
          return { items: [...state.items, { ...item, quantity: item.quantity || 1 }], isOpen: shouldOpen }
        })
      },

      removeItem: (productId: string, variant?: any) => {
        const targetKey = getVariantKey(variant)
        set((state) => {
          const nextItems = state.items.filter((i) => {
            const isSameProduct = i.productId === productId
            if (!isSameProduct) return true
            if (targetKey) {
              return getVariantKey(i.variant) !== targetKey
            }
            if (!i.variant && !targetKey) return false
            return getVariantKey(i.variant) !== targetKey
          })
          return nextItems.length === 0
            ? { items: nextItems, couponCode: '', discount: 0 }
            : { items: nextItems }
        })
      },

      updateQuantity: (productId: string, quantity: number, variant?: any) => {
        if (quantity <= 0) {
          get().removeItem(productId, variant)
          return
        }
        const targetKey = getVariantKey(variant)
        set((state) => ({
          items: state.items.map((i) => {
            const isMatch = i.productId === productId && getVariantKey(i.variant) === targetKey
            return isMatch ? { ...i, quantity } : i
          }),
        }))
      },

      clearCart: () => set({ items: [], couponCode: '', discount: 0 }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      applyCoupon: (code: string, discount: number) => set({ couponCode: code, discount }),
      removeCoupon: () => set({ couponCode: '', discount: 0 }),

      getSubtotal: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      getTotal: () => {
        const subtotal = get().getSubtotal()
        return Math.max(0, subtotal - get().discount)
      },
      getItemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    { 
      name: 'drs-cart-storage',
      partialize: (state) => ({ 
        items: state.items, 
        couponCode: state.couponCode, 
        discount: state.discount 
      })
    }
  )
)
