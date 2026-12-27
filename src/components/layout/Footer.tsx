'use client'
import Link from 'next/link'
import Image from 'next/image'
import { Phone, Mail, MapPin, Instagram, MessageCircle, Youtube, ShieldCheck, Truck, Clock, Sparkles } from 'lucide-react'
import { SAREE_COLLECTIONS } from '@/lib/constants'
import { usePublicSettings, formatIndianPhoneDisplay, instagramHref } from '@/hooks/usePublicSettings'

export default function Footer() {
  const { settings } = usePublicSettings()
  const displayPhone = formatIndianPhoneDisplay(settings.phone)
  const cleanPhoneHref = settings.phone.replace(/[^0-9+]/g, '') || '6374966736'
  const waHref = `https://wa.me/${settings.whatsappNumber}`
  const igHref = instagramHref(settings.instagram)
  const ytHref = settings.youtube || 'https://www.youtube.com/channel/UChvSGREGzy5vEmlvnyPoWmg'

  return (
    <footer className="bg-[#0c0a09] text-stone-300 border-t border-amber-950/40 relative overflow-hidden content-visibility-footer">
      {/* Subtle background ambient light */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-950/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-950/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Value Strip */}
      <div className="border-b border-stone-800/80 bg-stone-950/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center md:text-left">
            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 flex-shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white text-xs font-semibold uppercase tracking-wider">Direct Salem Weaves</h4>
                <p className="text-stone-400 text-xs mt-0.5">Kanchipuram, Banarasi &amp; Kubera Pattu</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center text-fuchsia-400 flex-shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white text-xs font-semibold uppercase tracking-wider">Authentic Zari Quality</h4>
                <p className="text-stone-400 text-xs mt-0.5">Hand-inspected borders &amp; rich silk weaves</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white text-xs font-semibold uppercase tracking-wider">Pan-India Delivery</h4>
                <p className="text-stone-400 text-xs mt-0.5">Tracked, insured express shipment</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white text-xs font-semibold uppercase tracking-wider">Secure Payments</h4>
                <p className="text-stone-400 text-xs mt-0.5">UPI, RuPay, Net Banking & COD</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">
          {/* Brand Presentation */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-3 group mb-4">
              <div className="w-11 h-11 rounded-xl overflow-hidden bg-white ring-1 ring-amber-500/30 flex items-center justify-center flex-shrink-0 group-hover:ring-amber-500/60 transition-all p-0.5">
                <Image 
                  src="/logo.jpg" 
                  alt="DRS TRADERS" 
                  width={44} 
                  height={44} 
                  unoptimized
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
              <div>
                <div className="font-serif font-bold text-xl text-white tracking-wide group-hover:text-amber-200 transition-colors">
                  DRS TRADERS
                </div>
                <div className="text-[11px] text-amber-400/90 font-sans tracking-widest uppercase">
                  Salem, Tamil Nadu
                </div>
              </div>
            </Link>

            <p className="text-sm text-stone-400 leading-relaxed max-w-sm mb-6">
              Salem’s signature destination for handpicked Elampillai Pattu, Kanchipuram Silk, Banarasi Botty, Kubera Pattu, and Linen Cotton Sarees crafted by master artisans for weddings, celebrations, and timeless elegance.
            </p>

            <div className="flex items-center gap-3">
              <a 
                href={igHref}
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-center text-stone-400 hover:text-pink-400 hover:border-pink-500/40 hover:bg-stone-800 transition-all"
                title="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a 
                href={ytHref}
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-center text-stone-400 hover:text-red-400 hover:border-red-500/40 hover:bg-stone-800 transition-all"
                title="YouTube Channel"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a 
                href={waHref}
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-center text-stone-400 hover:text-emerald-400 hover:border-emerald-500/40 hover:bg-stone-800 transition-all"
                title="WhatsApp Direct"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Saree Collections */}
          <div>
            <h3 className="font-serif font-bold text-white text-base mb-4 tracking-wide">
              <span>Saree Collections</span>
            </h3>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li>
                <Link href="/sarees" className="text-stone-300 font-semibold hover:text-amber-300 transition-colors">
                  All Sarees
                </Link>
              </li>
              <li>
                <Link href="/salem-sarees" className="text-stone-300 font-semibold hover:text-amber-300 transition-colors">
                  Salem Sarees
                </Link>
              </li>
              <li>
                <Link href="/elampillai-sarees" className="text-stone-300 font-semibold hover:text-amber-300 transition-colors">
                  Elampillai Pattu Sarees
                </Link>
              </li>
              <li>
                <Link href="/banarasi-sarees" className="hover:text-amber-300 transition-colors">
                  Banarasi Sarees
                </Link>
              </li>
              <li>
                <Link href="/linen-cotton-sarees" className="hover:text-amber-300 transition-colors">
                  Linen Cotton Sarees
                </Link>
              </li>
              <li>
                <Link href="/kanchi-cotton-sarees" className="hover:text-amber-300 transition-colors">
                  Kanchi Cotton Sarees
                </Link>
              </li>
              <li>
                <Link href="/kalyani-cotton-sarees" className="hover:text-amber-300 transition-colors">
                  Kalyani Cotton Sarees
                </Link>
              </li>
              {SAREE_COLLECTIONS.map((sub) => (
                <li key={sub.id}>
                  <Link href={`/sarees?collection=${sub.slug}`} className="hover:text-amber-300 transition-colors">
                    {sub.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Boutique Quick Links */}
          <div>
            <h3 className="font-serif font-bold text-white text-base mb-4 tracking-wide">
              <span>Boutique Guide</span>
            </h3>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li>
                <Link href="/sarees?filter=bestsellers" className="text-stone-300 font-semibold hover:text-amber-300 transition-colors">
                  Signature Bestsellers
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-amber-300 transition-colors">
                  Our Salem Heritage
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-amber-300 transition-colors">
                  Track Saree Order
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-amber-300 transition-colors">
                  Silk Care &amp; FAQs
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-amber-300 transition-colors">
                  Bridal &amp; Wholesale Inquiry
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care & Contact */}
          <div>
            <h3 className="font-serif font-bold text-white text-base mb-4 tracking-wide">
              Customer Support
            </h3>
            <ul className="space-y-3 text-sm text-stone-400">
              <li>
                <a 
                  href={`tel:${cleanPhoneHref}`}
                  className="flex items-center gap-2.5 hover:text-white transition-colors group"
                >
                  <Phone className="w-4 h-4 text-amber-400/80 group-hover:text-amber-300 flex-shrink-0" />
                  <span>{displayPhone}</span>
                </a>
              </li>
              <li>
                <a 
                  href={waHref}
                  className="flex items-center gap-2.5 hover:text-white transition-colors group"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400/80 group-hover:text-emerald-300 flex-shrink-0" />
                  <span>WhatsApp Support</span>
                </a>
              </li>
              <li>
                <a 
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-2.5 hover:text-white transition-colors group"
                >
                  <Mail className="w-4 h-4 text-amber-400/80 group-hover:text-amber-300 flex-shrink-0" />
                  <span className="truncate">{settings.email}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 pt-1">
                <MapPin className="w-4 h-4 text-amber-400/80 flex-shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed">
                  Salem, Tamil Nadu, India.<br />
                  <span className="text-stone-500">Pan-India Express Shipping</span>
                </span>
              </li>
            </ul>

            <div className="mt-4 pt-4 border-t border-stone-800/80 flex flex-wrap gap-x-3 gap-y-1 text-xs">
              <Link href="/track-order" className="text-stone-400 hover:text-white transition-colors">
                Track Order
              </Link>
              <span className="text-stone-700">•</span>
              <Link href="/about" className="text-stone-400 hover:text-white transition-colors">
                About Us
              </Link>
              <span className="text-stone-700">•</span>
              <Link href="/policies/returns" className="text-stone-400 hover:text-white transition-colors">
                Return Policy
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-stone-800/80 bg-black/60 pb-[max(4.5rem,calc(env(safe-area-inset-bottom,0px)+4rem))] sm:pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:pr-44 text-xs text-stone-500">
            <div suppressHydrationWarning>
              © {new Date().getFullYear()} DRS TRADERS. All rights reserved. Salem, Tamil Nadu.
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <Link href="/policies/privacy" className="hover:text-stone-400 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/policies/terms" className="hover:text-stone-400 transition-colors">
                Terms of Service
              </Link>
              <Link href="/policies/shipping" className="hover:text-stone-400 transition-colors">
                Shipping Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
