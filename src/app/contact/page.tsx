'use client'
import { useState } from 'react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import { Phone, Mail, MapPin, Instagram, MessageCircle, Send, Loader2, Youtube } from 'lucide-react'
import { usePublicSettings, formatIndianPhoneDisplay, instagramHref } from '@/hooks/usePublicSettings'

export default function ContactPage() {
  const { settings } = usePublicSettings()
  const displayPhone = formatIndianPhoneDisplay(settings.phone)
  const cleanPhoneHref = settings.phone.replace(/[^0-9+]/g, '') || '6374966736'
  const waHref = `https://wa.me/${settings.whatsappNumber}`
  const igHref = instagramHref(settings.instagram)
  const ytHref = settings.youtube || 'https://www.youtube.com/channel/UChvSGREGzy5vEmlvnyPoWmg'
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setSubmitted(true)
      } else {
        setErrorMsg(data.error || 'Failed to submit. Please reach us directly on WhatsApp.')
      }
    } catch (err: any) {
      setErrorMsg('Network error. Please reach us on WhatsApp or phone.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Header />
      <main className="min-h-screen">
        <div className="relative py-16 bg-gradient-to-br from-brand-600 to-pink-600 text-white text-center">
          <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2">Contact Us</h1>
          <p className="text-white/80">We&apos;re here to help — reach us on WhatsApp, phone, or email</p>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Contact Info */}
            <div className="space-y-4">
              <h2 className="font-bold text-xl text-gray-900 mb-6">Get In Touch</h2>
              <a href={waHref} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 rounded-2xl bg-green-50 hover:bg-green-100 transition-colors">
                <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center"><MessageCircle className="w-6 h-6 text-white" /></div>
                <div><div className="font-semibold text-green-800">WhatsApp (Fastest Response)</div><div className="text-green-600 text-sm">+{settings.whatsappNumber}</div></div>
              </a>
              <a href={`tel:${cleanPhoneHref}`} className="flex items-center gap-4 p-4 rounded-2xl bg-blue-50 hover:bg-blue-100 transition-colors">
                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center"><Phone className="w-6 h-6 text-white" /></div>
                <div><div className="font-semibold text-blue-800">Phone Call</div><div className="text-blue-600 text-sm">{displayPhone}</div></div>
              </a>
              <a href={`mailto:${settings.email}`} className="flex items-center gap-4 p-4 rounded-2xl bg-purple-50 hover:bg-purple-100 transition-colors">
                <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center"><Mail className="w-6 h-6 text-white" /></div>
                <div><div className="font-semibold text-purple-800">Email</div><div className="text-purple-600 text-sm">{settings.email}</div></div>
              </a>
              <a href={igHref} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 rounded-2xl bg-pink-50 hover:bg-pink-100 transition-colors">
                <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-500 rounded-xl flex items-center justify-center"><Instagram className="w-6 h-6 text-white" /></div>
                <div><div className="font-semibold text-pink-800">Instagram</div><div className="text-pink-600 text-sm">{settings.instagram}</div></div>
              </a>
              <a href={ytHref} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 rounded-2xl bg-red-50 hover:bg-red-100 transition-colors">
                <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center"><Youtube className="w-6 h-6 text-white" /></div>
                <div><div className="font-semibold text-red-800">YouTube Channel</div><div className="text-red-600 text-sm">Subscribe to DRS Traders</div></div>
              </a>
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-orange-50">
                <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center"><MapPin className="w-6 h-6 text-white" /></div>
                <div><div className="font-semibold text-orange-800">Location</div><div className="text-orange-600 text-sm">Salem, Tamil Nadu, India</div></div>
              </div>

              <div className="mt-6">
                <p className="text-sm text-gray-500 font-medium mb-2">Business Hours:</p>
                <p className="text-sm text-gray-600">Mon–Sat: 9 AM – 7 PM IST</p>
                <p className="text-sm text-gray-600">Sunday: 10 AM – 4 PM IST</p>
                <p className="text-sm text-gray-500 mt-2">WhatsApp queries answered 7 days a week</p>
              </div>
            </div>

            {/* Contact Form */}
            <div className="card p-6">
              {submitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Send className="w-8 h-8 text-green-500" />
                  </div>
                  <h3 className="font-bold text-lg text-gray-900 mb-2">Message Sent! 🎉</h3>
                  <p className="text-gray-600 text-sm">We&apos;ll get back to you within 24 hours. For instant response, WhatsApp us!</p>
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-whatsapp mt-4 inline-flex">
                    <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
                  </a>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h3 className="font-semibold text-lg text-gray-900">Send us a Message</h3>
                  <input required placeholder="Your Name *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="input-field" />
                  <input required placeholder="Phone / WhatsApp *" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="input-field" type="tel" />
                  <input placeholder="Email (optional)" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="input-field" type="email" />
                  <textarea required placeholder="Your Message *" value={form.message} onChange={e => setForm({...form, message: e.target.value})} rows={4} className="input-field resize-none" />
                  {errorMsg && (
                    <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
                      {errorMsg}
                    </div>
                  )}
                  <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                    {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</> : <><Send className="w-4 h-4" /> Send Message</>}
                  </button>
                  <p className="text-xs text-gray-500 text-center">Or WhatsApp us directly for instant response</p>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
