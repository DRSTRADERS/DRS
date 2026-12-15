import Link from 'next/link'
import { Sparkles, MapPin, ShieldCheck, ArrowRight, ChevronDown } from 'lucide-react'

const HOME_FAQS = [
  {
    q: 'Where can I buy authentic Salem sarees and Elampillai pattu sarees online?',
    a: 'DRS TRADERS ships authentic Salem silk sarees, Elampillai soft pattu sarees, Kanchipuram zari weaves, Banarasi semi-katan, Kubera pattu, and pure linen cotton sarees directly from Salem, Tamil Nadu across all Indian states with UPI and Cash on Delivery.',
  },
  {
    q: 'What makes Elampillai and Salem sarees special?',
    a: 'Salem and the neighboring weaving town of Elampillai are famous across India for lightweight soft pattu sarees, rich temple borders, Kubera pattu weaves, bright zari pallus, and breathable Salem linen cotton suitable for both grand weddings and daily comfort.',
  },
  {
    q: 'Do DRS TRADERS sarees come with a blouse piece and official GST invoice?',
    a: 'Yes. Every saree comes with an unstitched running blouse piece (unless noted otherwise), quality inspection before dispatch, 7-day easy exchange, and an official GST tax invoice available at checkout and in your account dashboard.',
  },
  {
    q: 'Do you offer Cash on Delivery (COD) and pan-India shipping for sarees?',
    a: 'Yes, Cash on Delivery (COD) and online UPI/Card payments are available across India with insured courier dispatch (Standard 5–7 days, Express 2–3 days) and live order tracking.',
  },
]

export default function SareeHeritageSeo() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  }

  return (
    <section
      aria-labelledby="salem-elampillai-heritage-heading"
      className="py-12 sm:py-16 bg-gradient-to-b from-white/50 via-purple-50/20 to-[#FAF9F6] border-t border-amber-200/40"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Heritage & Craftsmanship Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-white/85 backdrop-blur-xl rounded-3xl border border-amber-200/60 p-6 sm:p-10 shadow-sm">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-purple-50 text-purple-900 border border-purple-200/80">
              <MapPin className="w-3.5 h-3.5 text-amber-600" />
              <span>Direct from Salem &amp; Elampillai Looms</span>
            </div>

            <h2
              id="salem-elampillai-heritage-heading"
              className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 leading-snug"
            >
              Salem Silk Sarees &amp; Original Elampillai Pattu Sarees Online
            </h2>

            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Founded in <strong>Salem, Tamil Nadu</strong>, DRS TRADERS curates authentic{' '}
              <Link href="/salem-sarees" className="text-purple-800 font-semibold underline underline-offset-4 hover:text-amber-700">
                Salem sarees
              </Link>{' '}
              and{' '}
              <Link href="/elampillai-sarees" className="text-purple-800 font-semibold underline underline-offset-4 hover:text-amber-700">
                Elampillai sarees
              </Link>{' '}
              (popularly known across India as Illampillai &amp; Ellampillai pattu) alongside royal{' '}
              <Link href="/sarees?collection=kanchipuram" className="text-purple-800 font-semibold hover:underline">
                Kanchipuram Silk
              </Link>
              ,{' '}
              <Link href="/kanchi-cotton-sarees" className="text-purple-800 font-semibold hover:underline">
                Kanchi Cotton sarees
              </Link>
              ,{' '}
              <Link href="/kalyani-cotton-sarees" className="text-purple-800 font-semibold hover:underline">
                Kalyani Cotton
              </Link>
              , festive{' '}
              <Link href="/sarees?collection=kubera-pattu" className="text-purple-800 font-semibold hover:underline">
                Kubera Pattu
              </Link>
              ,{' '}
              <Link href="/banarasi-sarees" className="text-purple-800 font-semibold hover:underline">
                Banarasi sarees
              </Link>
              , and breathable{' '}
              <Link href="/linen-cotton-sarees" className="text-purple-800 font-semibold hover:underline">
                Linen Cotton sarees
              </Link>
              .
            </p>

            <p className="text-sm text-stone-600 leading-relaxed">
              Whether you are shopping for a bridal muhurtham silk drape, lightweight Elampillai soft pattu for temple ceremonies, or everyday Salem cotton, Kalyani cotton border drapes &amp; digital printed linen sarees, every piece is loom-inspected and dispatched across India with Cash on Delivery and UPI.
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                href="/salem-sarees"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-purple-900 text-amber-200 hover:bg-purple-800 transition-colors shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Shop Salem Sarees</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/elampillai-sarees"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-amber-400 text-stone-950 hover:bg-amber-300 transition-colors shadow-xs"
              >
                <span>Shop Elampillai Sarees</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/banarasi-sarees"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-stone-100 text-stone-800 hover:bg-stone-200 transition-colors"
              >
                <span>Banarasi Sarees</span>
              </Link>
              <Link
                href="/linen-cotton-sarees"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-stone-100 text-stone-800 hover:bg-stone-200 transition-colors"
              >
                <span>Linen Cotton</span>
              </Link>
              <Link
                href="/kanchi-cotton-sarees"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-stone-100 text-stone-800 hover:bg-stone-200 transition-colors"
              >
                <span>Kanchi Cotton</span>
              </Link>
              <Link
                href="/kalyani-cotton-sarees"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-stone-100 text-stone-800 hover:bg-stone-200 transition-colors"
              >
                <span>Kalyani Cotton</span>
              </Link>
            </div>
          </div>

          {/* Searchable Heritage FAQs */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Salem &amp; Elampillai Saree Buying Guide (FAQ)</span>
            </div>
            <div className="space-y-2.5">
              {HOME_FAQS.map((item, idx) => (
                <details
                  key={item.q}
                  open={idx === 0}
                  className="group rounded-2xl border border-stone-200/80 bg-stone-50/70 open:bg-white open:border-purple-200 transition-colors"
                >
                  <summary className="flex items-center justify-between gap-3 cursor-pointer list-none px-4 py-3 text-xs sm:text-sm font-bold text-stone-900">
                    <span>{item.q}</span>
                    <ChevronDown className="w-4 h-4 text-stone-500 flex-shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="px-4 pb-3.5 text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
