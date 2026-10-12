import Link from 'next/link'
import { Phone, Mail, MapPin, Instagram, MessageCircle, Youtube } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gradient-to-br from-brand-950 via-gray-900 to-brand-900 text-gray-300 border-t border-brand-900">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-black flex items-center justify-center flex-shrink-0">
                <img src="/logo.jpg" alt="DRS TRADERS" className="w-full h-full object-contain" />
              </div>
              <div>
                <div className="font-display font-bold text-lg text-white">DRS TRADERS</div>
                <div className="text-xs text-gray-400">Salem, Tamil Nadu</div>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Premium Clothes & Quality Coconut Products — Trusted by Customers Across India.
            </p>
            <div className="flex items-center gap-3">
              <a href="https://instagram.com/drs_traders" target="_blank" rel="noopener noreferrer"
                className="p-2 rounded-lg bg-gray-800 hover:bg-pink-600 transition-colors"
                title="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://www.youtube.com/channel/UChvSGREGzy5vEmlvnyPoWmg" target="_blank" rel="noopener noreferrer"
                className="p-2 rounded-lg bg-gray-800 hover:bg-red-600 transition-colors"
                title="YouTube Channel">
                <Youtube className="w-4 h-4" />
              </a>
              <a href="https://wa.me/916374966736" target="_blank" rel="noopener noreferrer"
                className="p-2 rounded-lg bg-gray-800 hover:bg-green-600 transition-colors"
                title="WhatsApp">
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="font-semibold text-white mb-4">Shop</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/clothes" className="hover:text-white transition-colors">Silk Sarees & Clothes</Link></li>
              <li><Link href="/clothes?subcategory=cotton" className="hover:text-white transition-colors">Cotton Wear</Link></li>
              <li><Link href="/clothes?subcategory=designer" className="hover:text-white transition-colors">Designer Clothes</Link></li>
              <li><Link href="/coconut-products" className="hover:text-white transition-colors">Cocopeat 5kg</Link></li>
              <li><Link href="/coconut-products?subcategory=10kg" className="hover:text-white transition-colors">Cocopeat 10kg</Link></li>
              <li><Link href="/coconut-products?subcategory=bulk" className="hover:text-white transition-colors">Bulk Coconut Products</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/track-order" className="hover:text-white transition-colors">Track Order</Link></li>
              <li><Link href="/faq" className="hover:text-white transition-colors">FAQ / Help Center</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link href="/policies/shipping" className="hover:text-white transition-colors">Shipping Policy</Link></li>
              <li><Link href="/policies/returns" className="hover:text-white transition-colors">Return Policy</Link></li>
              <li><Link href="/policies/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/policies/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-white mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="tel:6374966736" className="flex items-center gap-2 hover:text-white transition-colors">
                  <Phone className="w-4 h-4 text-brand-400 flex-shrink-0" />
                  +91 6374966736
                </a>
              </li>
              <li>
                <a href="https://wa.me/916374966736" className="flex items-center gap-2 hover:text-white transition-colors">
                  <MessageCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                  WhatsApp Us
                </a>
              </li>
              <li>
                <a href="mailto:drstraders07@gmail.com" className="flex items-center gap-2 hover:text-white transition-colors">
                  <Mail className="w-4 h-4 text-brand-400 flex-shrink-0" />
                  drstraders07@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
                <span>Based in Salem, Tamil Nadu<br />Pan-India Shipping</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Trust Bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-wrap justify-center gap-6 text-xs text-gray-500 mb-4">
            <span className="flex items-center gap-1">💳 UPI & COD Available</span>
            <span className="flex items-center gap-1">📦 Pan-India Shipping</span>
            <span className="flex items-center gap-1">🔒 Secure Payments</span>
            <span className="flex items-center gap-1">🔄 7-Day Easy Returns</span>
            <span className="flex items-center gap-1">🧳 GST Invoice Available</span>
          </div>
          <div className="text-center text-xs text-gray-500">
            © {new Date().getFullYear()} DRS TRADERS. All rights reserved. Based in Salem, Tamil Nadu.
            <span className="mx-2">|</span>
            <span>Powered by ❤️ Made in India</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
