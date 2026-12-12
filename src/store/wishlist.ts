import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface WishlistItem {
  productId: string
  title: string
  slug: string
  price: number
  mrp?: number
  image: string
  subcategory?: string
  category: string
  addedAt: string
}

interface WishlistStore {
  items: WishlistItem[]
  toggleItem: (item: Omit<WishlistItem, 'addedAt'>) => boolean
  removeItem: (productId: string) => void
  clearWishlist: () => void
  hasItem: (productId: string) => boolean
  getCount: () => number
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],

      toggleItem: (item) => {
        const exists = get().items.some((i) => i.productId === item.productId)
        if (exists) {
          set((state) => ({
            items: state.items.filter((i) => i.productId !== item.productId),
          }))
          return false
        }
        set((state) => ({
          items: [{ ...item, addedAt: new Date().toISOString() }, ...state.items],
        }))
        return true
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }))
      },

      clearWishlist: () => set({ items: [] }),

      hasItem: (productId) => get().items.some((i) => i.productId === productId),

      getCount: () => get().items.length,
    }),
    {
      name: 'drs-wishlist-storage',
      partialize: (state) => ({ items: state.items }),
    }
  )
)
