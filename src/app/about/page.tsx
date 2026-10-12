import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import Link from 'next/link'
import { MapPin, Phone, Mail, Instagram, Shield, Truck, Star, Youtube } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About DRS TRADERS — Salem, Tamil Nadu',
  description: 'Learn about DRS TRADERS — your trusted source for premium sarees and quality cocopeat, based in Salem, Tamil Nadu. Serving customers across India.',
}

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="pt-16">
        {/* Hero */}
        <div className="relative py-20 saree-gradient text-white text-center">
          <h1 className="font-display text-4xl sm:text-5xl font-bold mb-4">About DRS TRADERS</h1>
          <p className="text-white/90 text-lg max-w-2xl mx-auto px-4">
            Premium Sarees & Quality Cocopeat — Trusted by Customers Across India
          </p>
          <div className="flex items-center justify-center gap-2 mt-4 text-white/80">
            <MapPin className="w-4 h-4" />
            <span>Based in Salem, Tamil Nadu</span>
          </div>
        </div>

        {/* Story */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-display text-3xl font-bold text-gray-900 mb-4">Our Story</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                DRS TRADERS was founded with a simple mission: to bring premium quality products directly to customers across India at fair prices. Based in the heart of Salem, Tamil Nadu — a city known for its textile heritage — we started with a passion for beautiful sarees.
              </p>
              <p className="text-gray-600 leading-relaxed mb-4">
                Recognizing the agricultural richness of Tamil Nadu, we expanded into cocopeat — a sustainable, eco-friendly growing medium sourced from coconut husks. Today, we proudly serve home gardeners, farmers, and agriculture enthusiasts across India.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Every product we sell is carefully sourced and quality-checked. We believe in transparent pricing, honest service, and building lasting relationships with our customers.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="card p-6 text-center">
                <div className="text-3xl font-bold text-saree-primary mb-1">1000+</div>
                <div className="text-gray-600 text-sm">Happy Customers</div>
              </div>
              <div className="card p-6 text-center">
                <div className="text-3xl font-bold text-cocopeat-primary mb-1">50+</div>
                <div className="text-gray-600 text-sm">Saree Styles</div>
              </div>
              <div className="card p-6 text-center">
                <div className="text-3xl font-bold text-amber-500 mb-1">28+</div>
                <div className="text-gray-600 text-sm">States Served</div>
              </div>
              <div className="card p-6 text-center">
                <div className="text-3xl font-bold text-brand-600 mb-1">4.7★</div>
                <div className="text-gray-600 text-sm">Average Rating</div>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="bg-gray-50 py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl font-bold text-gray-900 text-center mb-10">Our Values</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                { icon: Shield, title: 'Quality First', desc: 'Every product is quality-checked before dispatch. We never compromise on quality.', color: 'text-blue-500', bg: 'bg-blue-50' },
                { icon: Truck, title: 'Pan-India Delivery', desc: 'We deliver to every corner of India. Fast, reliable, and tracked.', color: 'text-green-500', bg: 'bg-green-50' },
                { icon: Star, title: 'Customer First', desc: 'Your satisfaction is our priority. Easy returns, WhatsApp support, and honest service.', color: 'text-amber-500', bg: 'bg-amber-50' },
              ].map(({ icon: Icon, title, desc, color, bg }) => (
                <div key={title} className="card p-6 text-center">
                  <div className={`w-14 h-14 ${bg} rounded-2xl flex items-center justify-center mx-auto mb-4`}><Icon className={`w-7 h-7 ${color}`} /></div>
                  <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                  <p className="text-gray-600 text-sm">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="font-display text-3xl font-bold text-gray-900 text-center mb-10">Get In Touch</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <a href="tel:6374966736" className="card p-6 flex items-center gap-4 hover:shadow-product-hover transition-all group">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center"><Phone className="w-6 h-6 text-green-600" /></div>
              <div><div className="font-semibold text-gray-900">Phone / WhatsApp</div><div className="text-gray-600">+91 6374966736</div></div>
            </a>
            <a href="mailto:drstraders07@gmail.com" className="card p-6 flex items-center gap-4 hover:shadow-product-hover transition-all">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center"><Mail className="w-6 h-6 text-blue-600" /></div>
              <div><div className="font-semibold text-gray-900">Email</div><div className="text-gray-600">drstraders07@gmail.com</div></div>
            </a>
            <a href="https://instagram.com/drs_traders" target="_blank" rel="noopener noreferrer" className="card p-6 flex items-center gap-4 hover:shadow-product-hover transition-all">
              <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center"><Instagram className="w-6 h-6 text-pink-600" /></div>
              <div><div className="font-semibold text-gray-900">Instagram</div><div className="text-gray-600">@drs_traders</div></div>
            </a>
            <a href="https://www.youtube.com/channel/UChvSGREGzy5vEmlvnyPoWmg" target="_blank" rel="noopener noreferrer" className="card p-6 flex items-center gap-4 hover:shadow-product-hover transition-all">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center"><Youtube className="w-6 h-6 text-red-600" /></div>
              <div><div className="font-semibold text-gray-900">YouTube Channel</div><div className="text-gray-600">Subscribe on YouTube</div></div>
            </a>
            <div className="card p-6 flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center"><MapPin className="w-6 h-6 text-orange-600" /></div>
              <div><div className="font-semibold text-gray-900">Location</div><div className="text-gray-600">Salem, Tamil Nadu, India</div></div>
            </div>
          </div>
          <div className="text-center mt-8">
            <Link href="/contact" className="btn-primary">Contact Us</Link>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
