'use client'
import { usePathname } from 'next/navigation'
import { MessageCircle } from 'lucide-react'
import { usePublicSettings } from '@/hooks/usePublicSettings'

export default function WhatsAppButton() {
  const pathname = usePathname()
  const { settings } = usePublicSettings()
  const isProductDetail = pathname?.startsWith('/products/')
  const hideOnCheckoutFlow = pathname === '/cart' || pathname === '/checkout'

  if (hideOnCheckoutFlow) return null

  return (
    <a
      href={`https://wa.me/${settings.whatsappNumber}?text=Hi%20DRS%20TRADERS%2C%20I'm%20interested%20in%20your%20products!`}
      target="_blank"
      rel="noopener noreferrer"
      className={`group fixed right-3 sm:right-6 z-30 items-center justify-center gap-2.5 min-w-[44px] min-h-[44px] w-11 h-11 sm:w-auto sm:h-auto bg-emerald-600/95 hover:bg-emerald-700 text-white sm:px-4 sm:py-3 rounded-full shadow-[0_8px_24px_rgba(5,150,105,0.38)] hover:shadow-[0_12px_36px_rgba(5,150,105,0.6)] transition-all duration-300 hover:scale-105 active:scale-95 border border-emerald-400/40 ${
        isProductDetail
          ? 'hidden sm:flex bottom-6'
          : 'flex bottom-[calc(0.85rem+env(safe-area-inset-bottom,0px))] sm:bottom-6'
      }`}
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle className="w-5 h-5 fill-current flex-shrink-0" />
      <span className="text-xs font-semibold tracking-wide hidden sm:inline-block">Chat on WhatsApp</span>
    </a>
  )
}
