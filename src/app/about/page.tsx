import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import Link from 'next/link'
import { MapPin, Phone, Mail, Instagram, Shield, Truck, Star, Youtube, Award, CheckCircle2 } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About DRS TRADERS — Founder Dhiinesh Marithopai | Salem, Tamil Nadu',
  description: 'Learn about DRS TRADERS founded by Dhiinesh Marithopai in Salem, Tamil Nadu. Trusted source for premium clothes and natural coconut products serving customers across India.',
}

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-stone-50/50">
        {/* Hero */}
        <div className="relative py-16 sm:py-20 bg-gradient-to-r from-[#1a0528] via-[#2d0942] to-[#1a0528] text-white text-center">
          <div className="max-w-4xl mx-auto px-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30 mb-4">
              Salem, Tamil Nadu
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-extrabold mb-4 tracking-tight">
              About DRS TRADERS
            </h1>
            <p className="text-stone-200 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Premium Clothes & Natural Coconut Products — Direct from Salem to Customers Across India
            </p>
            <div className="flex items-center justify-center gap-2 mt-4 text-amber-300/90 text-sm font-medium">
              <MapPin className="w-4 h-4" />
              <span>Salem, Tamil Nadu, India</span>
            </div>
          </div>
        </div>

        {/* ─── FOUNDER SPOTLIGHT SECTION ─── */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
          <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#1a0826] via-[#2c0e3e] to-[#12051b] text-white p-6 sm:p-10 shadow-2xl border border-amber-400/40 relative">
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8 text-center md:text-left">
              {/* Founder Portrait Frame */}
              <div className="flex-shrink-0 flex flex-col items-center">
                <div className="w-44 h-56 sm:w-52 sm:h-64 rounded-2xl bg-gradient-to-tr from-amber-400 via-amber-200 to-amber-500 p-1 shadow-2xl">
                  <div className="w-full h-full rounded-xl overflow-hidden bg-stone-900 relative">
                    <img
                      src="/founder.jpg"
                      alt="FOUNDER OF DRS TRADERS-DHIINESH MARITHOPAI"
                      decoding="async"
                      className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>
                <div className="mt-3 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-amber-400/30 text-[11px] font-semibold text-amber-300 uppercase tracking-wider">
                  Founder & Proprietor
                </div>
              </div>

              {/* Founder Details */}
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-3">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    <Award className="w-3.5 h-3.5" /> Founder & Visionary
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Salem Native
                  </span>
                </div>

                <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-1">
                  FOUNDER OF DRS TRADERS-DHIINESH MARITHOPAI
                </h2>

                <p className="text-amber-300 font-semibold text-sm mb-4">
                  Founder & Proprietor · DRS TRADERS, Salem, Tamil Nadu
                </p>

                <blockquote className="border-l-2 border-amber-400/60 pl-4 italic text-stone-200 text-sm mb-4 bg-white/5 py-2 pr-3 rounded-r-xl">
                  “Our mission is simple: directly connect Salem’s master weavers and Tamil Nadu’s natural coconut farms with customers all across India — delivering uncompromising authenticity, honest pricing, and transparent service.”
                </blockquote>

                <p className="text-stone-300 text-sm leading-relaxed mb-5">
                  Under the personal vision and leadership of <strong>DHIINESH MARITHOPAI</strong>, DRS TRADERS has grown into a trusted destination for pure handloom textiles (Sarees, Shirts, Pants, Vestis) and premium eco-friendly coconut products (Cocopeat Bricks, Cocopeat Powder, Coconut, Pure Coconut Oil, and Coconut Scrubbers).
                </p>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-amber-200/90 font-medium pt-3 border-t border-white/10">
                  <span>📍 Based in Salem, Tamil Nadu</span>
                  <span>📦 Pan-India Doorstep Shipping</span>
                  <span>📞 Direct Support: +91 6374966736</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── OUR STORY ─── */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-purple-700">About Our Journey</span>
              <h2 className="font-serif text-3xl font-bold text-gray-900 mt-1 mb-4">Our Heritage & Mission</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                DRS TRADERS was established in Salem, Tamil Nadu — a historic epicenter of South Indian textile artistry. Founded by <strong>Dhiinesh Marithopai</strong>, our brand began with a clear purpose: to deliver authentic Salem handloom sarees, shirts, pants, and vestis directly to consumers without unfair middleman markups.
              </p>
              <p className="text-gray-600 leading-relaxed mb-4">
                Embracing Tamil Nadu's rich coconut groves, we expanded our catalog into 100% natural, eco-friendly coconut products — including expanding Cocopeat Bricks, Cocopeat Powder, fresh coconuts, cold-pressed coconut oil, and biodegradable coir scrubbers for urban gardeners and agriculture across India.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Every shipment is hand-verified for quality, packed with care in Salem, and dispatched via tracked courier partners pan-India.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="card p-6 text-center bg-white rounded-2xl border border-stone-200/80 shadow-sm">
                <div className="text-3xl font-extrabold text-purple-700 mb-1">1000+</div>
                <div className="text-gray-600 text-xs font-semibold">Happy Buyers Across India</div>
              </div>
              <div className="card p-6 text-center bg-white rounded-2xl border border-stone-200/80 shadow-sm">
                <div className="text-3xl font-extrabold text-emerald-700 mb-1">100%</div>
                <div className="text-gray-600 text-xs font-semibold">Genuine Salem Quality</div>
              </div>
              <div className="card p-6 text-center bg-white rounded-2xl border border-stone-200/80 shadow-sm">
                <div className="text-3xl font-extrabold text-amber-600 mb-1">28+</div>
                <div className="text-gray-600 text-xs font-semibold">States Served</div>
              </div>
              <div className="card p-6 text-center bg-white rounded-2xl border border-stone-200/80 shadow-sm">
                <div className="text-3xl font-extrabold text-rose-600 mb-1">4.9★</div>
                <div className="text-gray-600 text-xs font-semibold">Customer Rating</div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── TWO CORE PRODUCT PILLARS ─── */}
        <section className="bg-white py-16 border-y border-stone-200/60">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="font-serif text-3xl font-bold text-gray-900">What We Offer</h2>
              <p className="text-gray-500 text-sm mt-1">Specialized in two distinct, authentic product categories</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Clothes */}
              <div className="p-6 rounded-3xl bg-purple-50/60 border border-purple-100 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-800">Textiles & Apparel</span>
                  <h3 className="font-serif text-2xl font-bold text-stone-900 mt-1 mb-2">Clothes Collection</h3>
                  <p className="text-stone-600 text-sm leading-relaxed mb-4">
                    Authentic pure silk & cotton Sarees, formal and casual Shirts, tailored daily wear Pants, and traditional Salem Vestis (Dhotis) crafted with handloom precision.
                  </p>
                </div>
                <Link
                  href="/clothes"
                  className="inline-flex items-center gap-2 text-xs font-bold text-purple-800 hover:text-purple-950 uppercase tracking-wide"
                >
                  <span>Explore Clothes Collection →</span>
                </Link>
              </div>

              {/* Coconut Products */}
              <div className="p-6 rounded-3xl bg-emerald-50/60 border border-emerald-100 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Natural & Organic</span>
                  <h3 className="font-serif text-2xl font-bold text-stone-900 mt-1 mb-2">Coconut Products</h3>
                  <p className="text-stone-600 text-sm leading-relaxed mb-4">
                    Triple RO washed Cocopeat Bricks (5kg, 10kg, 20kg), ready-to-use Cocopeat Powder, farm-fresh Coconuts, pure wood-pressed Coconut Oil, and biodegradable Coir Scrubbers.
                  </p>
                </div>
                <Link
                  href="/coconut-products"
                  className="inline-flex items-center gap-2 text-xs font-bold text-emerald-800 hover:text-emerald-950 uppercase tracking-wide"
                >
                  <span>Explore Coconut Products →</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ─── OUR CORE VALUES ─── */}
        <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-bold text-gray-900 text-center mb-10">Our Commitments</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: 'Direct Sourcing', desc: 'No middlemen. Products are sourced straight from weavers and agricultural growers in Tamil Nadu.', color: 'text-purple-600', bg: 'bg-purple-50' },
              { icon: Truck, title: 'Pan-India Delivery', desc: 'Reliable doorstep shipping to all 28 states and union territories with tracking updates.', color: 'text-emerald-600', bg: 'bg-emerald-50' },
              { icon: Star, title: 'Customer First', desc: 'Friendly WhatsApp assistance, fair pricing, and secure UPI and Cash on Delivery support.', color: 'text-amber-600', bg: 'bg-amber-50' },
            ].map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="card p-6 text-center bg-white rounded-2xl border border-stone-200/80 shadow-sm">
                <div className={`w-14 h-14 ${bg} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                  <Icon className={`w-7 h-7 ${color}`} />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ─── GET IN TOUCH ─── */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <h2 className="font-serif text-3xl font-bold text-gray-900 text-center mb-8">Get In Touch With Us</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <a href="tel:6374966736" className="card p-5 flex items-center gap-4 bg-white rounded-2xl border border-stone-200/80 hover:shadow-md transition-all">
              <div className="w-11 h-11 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Phone className="w-5 h-5 text-green-700" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-stone-900 text-xs">Call / WhatsApp</div>
                <div className="text-stone-600 text-xs truncate">+91 6374966736</div>
              </div>
            </a>

            <a href="mailto:drstraders07@gmail.com" className="card p-5 flex items-center gap-4 bg-white rounded-2xl border border-stone-200/80 hover:shadow-md transition-all">
              <div className="w-11 h-11 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Mail className="w-5 h-5 text-blue-700" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-stone-900 text-xs">Email Us</div>
                <div className="text-stone-600 text-xs truncate">drstraders07@gmail.com</div>
              </div>
            </a>

            <a href="https://instagram.com/drs_traders" target="_blank" rel="noopener noreferrer" className="card p-5 flex items-center gap-4 bg-white rounded-2xl border border-stone-200/80 hover:shadow-md transition-all">
              <div className="w-11 h-11 bg-pink-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Instagram className="w-5 h-5 text-pink-700" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-stone-900 text-xs">Instagram</div>
                <div className="text-stone-600 text-xs truncate">@drs_traders</div>
              </div>
            </a>

            <a href="https://www.youtube.com/channel/UChvSGREGzy5vEmlvnyPoWmg" target="_blank" rel="noopener noreferrer" className="card p-5 flex items-center gap-4 bg-white rounded-2xl border border-stone-200/80 hover:shadow-md transition-all">
              <div className="w-11 h-11 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Youtube className="w-5 h-5 text-red-700" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-stone-900 text-xs">YouTube</div>
                <div className="text-stone-600 text-xs truncate">DRS TRADERS Official</div>
              </div>
            </a>

            <div className="card p-5 flex items-center gap-4 bg-white rounded-2xl border border-stone-200/80 sm:col-span-2">
              <div className="w-11 h-11 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-amber-700" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-stone-900 text-xs">Origin Location</div>
                <div className="text-stone-600 text-xs">Salem, Tamil Nadu, India — Shipping Across India</div>
              </div>
            </div>
          </div>

          <div className="text-center mt-10">
            <Link href="/contact" className="inline-flex items-center gap-2 px-8 py-3.5 bg-stone-900 text-white font-semibold text-xs rounded-full hover:bg-stone-800 transition-all shadow-md">
              <span>Send Us an Inquiry / Contact Page</span>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
