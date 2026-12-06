'use client'
import { useState } from 'react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { ChevronDown, MessageCircle } from 'lucide-react'

const FAQS = [
  {
    category: 'Shipping & Delivery',
    questions: [
      { q: 'How long does delivery take?', a: 'Standard delivery usually takes 5-7 business days depending on your location. Express shipping is available for select pin codes.' },
      { q: 'Do you ship pan-India?', a: 'Yes! We ship across all states and territories in India using reliable courier partners like Delhivery, Ecom Express, and BlueDart.' },
      { q: 'How can I track my order?', a: 'Once your order is shipped, you will receive an SMS and WhatsApp notification with your tracking number. You can also track your order directly on our website using the Track Order page.' },
    ]
  },
  {
    category: 'Returns & Refunds',
    questions: [
      { q: 'What is your return policy?', a: 'We offer a 7-day hassle-free return policy. If you receive a damaged or incorrect product, you can initiate a return from your account dashboard or by contacting us on WhatsApp.' },
      { q: 'How long do refunds take?', a: 'Refunds are processed within 24-48 hours after the returned item passes quality check. The amount will reflect in your original payment method within 5-7 working days.' },
    ]
  },
  {
    category: 'Payments',
    questions: [
      { q: 'Is Cash on Delivery (COD) available?', a: 'Yes, we offer Cash on Delivery (COD) for most pin codes across India. A nominal handling fee may apply for COD orders.' },
      { q: 'Are my online payments secure?', a: 'Absolutely! We use Razorpay, a highly secure and encrypted payment gateway that accepts UPI, Credit/Debit cards, Net Banking, and Wallets.' },
      { q: 'Can I get a GST Invoice?', a: 'Yes, GST invoices are available for all orders. You can enter your GST number during checkout if purchasing for business.' },
    ]
  },
  {
    category: 'Products & Quality',
    questions: [
      { q: 'Are the saree colors exactly as shown in pictures?', a: 'We try our best to ensure the colors in photos are as accurate as possible. However, slight variations may occur due to different screen resolutions and lighting conditions during photography.' },
      { q: 'How should I wash my silk sarees?', a: 'We highly recommend dry cleaning only for silk and zari sarees to preserve their natural luster, borders, and weave strength.' },
      { q: 'Do your sarees come with a running blouse piece?', a: 'Yes! All our Kanchipuram, Banarasi, Kubera Pattu, and Linen Cotton sarees include an unstitched matching running blouse piece unless specified otherwise in the product description.' },
    ]
  }
]

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<string | null>('0-0')

  return (
    <>
      <Header />
      <main className="min-h-screen py-8 sm:py-12 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-4">Frequently Asked Questions</h1>
            <p className="text-gray-500 max-w-xl mx-auto">
              Find answers to common questions about our products, shipping, returns, and more.
            </p>
          </div>

          <div className="space-y-12">
            {FAQS.map((category, catIndex) => (
              <div key={category.category}>
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 text-sm">
                    {catIndex + 1}
                  </div>
                  {category.category}
                </h2>
                
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-100">
                  {category.questions.map((faq, qIndex) => {
                    const id = `${catIndex}-${qIndex}`
                    const isOpen = openIndex === id

                    return (
                      <div key={id} className="transition-colors hover:bg-gray-50">
                        <button
                          onClick={() => setOpenIndex(isOpen ? null : id)}
                          className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 focus:outline-none"
                        >
                          <span className="font-semibold text-gray-900">{faq.q}</span>
                          <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-300 flex-shrink-0 ${isOpen ? 'rotate-180 text-brand-600' : ''}`} />
                        </button>
                        
                        <div 
                          className={`px-6 overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-48 pb-5 opacity-100' : 'max-h-0 opacity-0'}`}
                        >
                          <p className="text-gray-600 leading-relaxed text-sm">
                            {faq.a}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 bg-brand-50 border border-brand-100 rounded-3xl p-8 text-center">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
              <MessageCircle className="w-8 h-8 text-brand-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Still have questions?</h3>
            <p className="text-gray-600 mb-6">Can&apos;t find the answer you&apos;re looking for? Please chat with our friendly team.</p>
            <a 
              href="https://wa.me/916374966736" 
              target="_blank"
              className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-xl font-semibold transition-colors"
            >
              Chat on WhatsApp
            </a>
          </div>

        </div>
      </main>
      <Footer />
    </>
  )
}
