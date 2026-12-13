import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Variant } from '@/types'

export interface WishlistItem {
  productId: string
  title: string
  slug: string
  price: number
  mrp?: number
  image: string
  variant?: Variant
  subcategory?: string
  category: string
  addedAt: string
}

function getWishlistKey(productId: string, slug?: string | null): string {
  const cleanSlug = (slug || '').trim()
  return cleanSlug || productId
}

interface WishlistStore {
  items: WishlistItem[]
  toggleItem: (item: Omit<WishlistItem, 'addedAt'>) => boolean
  removeItem: (productId: string, slug?: string) => void
  clearWishlist: () => void
  hasItem: (productId: string, slug?: string) => boolean
  getCount: () => number
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],

      toggleItem: (item) => {
        const targetKey = getWishlistKey(item.productId, item.slug)
        const exists = get().items.some(
          (i) => getWishlistKey(i.productId, i.slug) === targetKey
        )
        if (exists) {
          set((state) => ({
            items: state.items.filter(
              (i) => getWishlistKey(i.productId, i.slug) !== targetKey
            ),
          }))
          return false
        }
        set((state) => ({
          items: [{ ...item, addedAt: new Date().toISOString() }, ...state.items],
        }))
        return true
      },

      removeItem: (productId, slug) => {
        set((state) => ({
          items: slug
            ? state.items.filter(
                (i) => getWishlistKey(i.productId, i.slug) !== getWishlistKey(productId, slug)
              )
            : state.items.filter((i) => i.productId !== productId),
        }))
      },

      clearWishlist: () => set({ items: [] }),

      hasItem: (productId, slug) => {
        if (slug) {
          const targetKey = getWishlistKey(productId, slug)
          return get().items.some((i) => getWishlistKey(i.productId, i.slug) === targetKey)
        }
        return get().items.some((i) => i.productId === productId)
      },

      getCount: () => get().items.length,
    }),
    {
      name: 'drs-wishlist-storage',
      partialize: (state) => ({ items: state.items }),
    }
  )
)
