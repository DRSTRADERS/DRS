'use client'
import { usePathname } from 'next/navigation'
import { MessageCircle } from 'lucide-react'

export default function WhatsAppButton() {
  const pathname = usePathname()
  const isProductDetail = pathname?.startsWith('/products/')

  return (
    <a
      href="https://wa.me/916374966736?text=Hi%20DRS%20TRADERS%2C%20I'm%20interested%20in%20your%20products!"
      target="_blank"
      rel="noopener noreferrer"
      className={`group fixed right-4 sm:right-6 z-40 flex items-center justify-center gap-2.5 min-w-[48px] min-h-[48px] bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-3 rounded-full shadow-[0_8px_30px_rgba(5,150,105,0.4)] hover:shadow-[0_12px_36px_rgba(5,150,105,0.6)] transition-all duration-300 hover:scale-105 active:scale-95 border border-emerald-400/40 ${
        isProductDetail
          ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] sm:bottom-6'
          : 'bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:bottom-6'
      }`}
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle className="w-5 h-5 fill-current flex-shrink-0" />
      <span className="text-xs font-semibold tracking-wide hidden sm:inline-block">Chat on WhatsApp</span>
    </a>
  )
}
