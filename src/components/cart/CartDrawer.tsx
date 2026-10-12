'use client'
import { useCartStore } from '@/store/cart'
import { X, ShoppingBag, Minus, Plus, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, getSubtotal, getTotal, discount } = useCartStore()

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeCart} />

      {/* Drawer */}
      <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-600" />
            <h2 className="font-semibold text-lg">Your Cart</h2>
            <span className="px-2 py-0.5 bg-brand-100 text-brand-700 text-sm rounded-full font-medium">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button onClick={closeCart} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <ShoppingBag className="w-16 h-16 text-gray-200" />
              <div>
                <p className="font-medium text-gray-900">Your cart is empty</p>
                <p className="text-sm text-gray-500 mt-1">Add some products to get started</p>
              </div>
              <div className="flex flex-col gap-2 w-full">
                <Link href="/sarees" onClick={closeCart}
                  className="btn-saree text-sm">
                  Shop Sarees
                </Link>
                <Link href="/cocopeat" onClick={closeCart}
                  className="btn-cocopeat text-sm">
                  Shop Cocopeat
                </Link>
              </div>
            </div>
          ) : (
            items.map((item, index) => (
              <div key={index} className="flex gap-3 p-3 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors">
                <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                  <Image
                    src={item.image || '/images/placeholder.jpg'}
                    alt={item.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.slug}`} onClick={closeCart}
                    className="text-sm font-medium text-gray-900 hover:text-brand-600 line-clamp-2">
                    {item.title}
                  </Link>
                  {item.variant && (
                    <p className="text-xs text-gray-500 mt-0.5 bg-gray-100 inline-block px-2 py-0.5 rounded-md font-medium">
                      {item.variant.label || item.variant.color || item.variant.packSize || 'Selected Option'}
                    </p>
                  )}
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1, JSON.stringify(item.variant))}
                        className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1, JSON.stringify(item.variant))}
                        className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900">{formatPrice(item.price * item.quantity)}</span>
                      <button
                        onClick={() => removeItem(item.productId, JSON.stringify(item.variant))}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t p-4 pb-8 space-y-3 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            {discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-green-600">Discount Applied</span>
                <span className="text-green-600 font-medium">-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-bold text-lg">{formatPrice(getTotal())}</span>
            </div>
            <p className="text-xs text-gray-500 text-center">Shipping calculated at checkout</p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="btn-primary w-full"
            >
              Proceed to Checkout
            </Link>
            <Link href="/cart" onClick={closeCart}
              className="block text-center text-sm text-brand-600 hover:underline">
              View Full Cart
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
