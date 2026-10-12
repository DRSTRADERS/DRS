import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CartItem } from '@/types'

interface CartStore {
  items: CartItem[]
  isOpen: boolean
  couponCode: string
  discount: number
  addItem: (item: CartItem) => void
  removeItem: (productId: string, variant?: string) => void
  updateQuantity: (productId: string, quantity: number, variant?: string) => void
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

      addItem: (item: CartItem) => {
        set((state) => {
          const existingIndex = state.items.findIndex(
            (i) => i.productId === item.productId && JSON.stringify(i.variant) === JSON.stringify(item.variant)
          )
          if (existingIndex >= 0) {
            const newItems = [...state.items]
            newItems[existingIndex] = {
              ...newItems[existingIndex],
              quantity: newItems[existingIndex].quantity + item.quantity,
            }
            return { items: newItems, isOpen: true }
          }
          return { items: [...state.items, item], isOpen: true }
        })
      },

      removeItem: (productId: string, variant?: string) => {
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && (!variant || JSON.stringify(i.variant) === variant))
          ),
        }))
      },

      updateQuantity: (productId: string, quantity: number, variant?: string) => {
        if (quantity <= 0) {
          get().removeItem(productId, variant)
          return
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && (!variant || JSON.stringify(i.variant) === variant)
              ? { ...i, quantity }
              : i
          ),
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
        return subtotal - get().discount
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
