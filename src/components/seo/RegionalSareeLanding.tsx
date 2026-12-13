import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ProductGrid from '@/components/product/ProductGrid'
import { ChevronRight, MapPin, Sparkles, ArrowRight, ChevronDown } from 'lucide-react'

export interface RegionalFaqItem {
  q: string
  a: string
}

export interface RegionalLandingConfig {
  path: string
  breadcrumbName: string
  badge: string
  h1: string
  intro: string
  editorialHeading: string
  editorialParagraphs: string[]
  highlights: string[]
  faqs: RegionalFaqItem[]
  relatedLinks: Array<{ label: string; href: string }>
}

export default function RegionalSareeLanding({
  config,
  products,
}: {
  config: RegionalLandingConfig
  products: any[]
}) {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in').replace(/\/$/, '')

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Sarees', item: `${baseUrl}/sarees` },
      { '@type': 'ListItem', position: 3, name: config.breadcrumbName, item: `${baseUrl}${config.path}` },
    ],
  }

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: config.h1,
    description: config.intro,
    url: `${baseUrl}${config.path}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.slice(0, 12).map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${baseUrl}/products/${p.slug}`,
        name: p.title,
      })),
    },
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: config.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#FAF9F6]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, '\\u003c') }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema).replace(/</g, '\\u003c') }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
        />

        {/* Hero Banner Header */}
        <section className="relative py-12 sm:py-16 bg-gradient-to-br from-[#190425] via-[#2c0942] to-[#12021c] text-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-stone-300 mb-4 flex-wrap">
              <Link href="/" className="hover:text-amber-300 transition-colors">Home</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/sarees" className="hover:text-amber-300 transition-colors">Sarees</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-amber-300 font-semibold">{config.breadcrumbName}</span>
            </nav>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/35 mb-4">
              <MapPin className="w-3.5 h-3.5" />
              <span>{config.badge}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight max-w-4xl">
              {config.h1}
            </h1>
            <p className="text-stone-200 text-sm sm:text-base md:text-lg mt-4 max-w-3xl leading-relaxed">
              {config.intro}
            </p>

            <div className="flex flex-wrap gap-2 mt-6">
              {config.highlights.map((h) => (
                <span
                  key={h}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-stone-100"
                >
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  <span>{h}</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Live Saree Product Grid */}
        <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
                Shop {config.breadcrumbName} ({products.length} Styles &amp; Shades)
              </h2>
              <p className="text-sm text-stone-500 mt-1">
                Direct from Salem &amp; Elampillai weavers — Pan-India courier &amp; Cash on Delivery available.
              </p>
            </div>
            <Link
              href="/sarees"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-900 bg-white px-4 py-2 rounded-full border border-purple-200 hover:bg-purple-50 transition-colors self-start sm:self-auto"
            >
              <span>Filter All Collections</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <ProductGrid products={products} theme="saree" activeSubcategoryName={config.breadcrumbName} />
        </section>

        {/* Regional Heritage Editorial Guide + FAQ */}
        <section className="py-10 sm:py-14 bg-white border-t border-amber-200/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-serif text-2xl font-bold text-stone-900">{config.editorialHeading}</h2>
              {config.editorialParagraphs.map((para, idx) => (
                <p key={idx} className="text-sm sm:text-base text-stone-600 leading-relaxed">
                  {para}
                </p>
              ))}
              <div className="flex flex-wrap gap-2 pt-2">
                {config.relatedLinks.map((lnk) => (
                  <Link
                    key={lnk.href}
                    href={lnk.href}
                    className="px-4 py-2 rounded-full text-xs font-bold bg-purple-50 text-purple-900 border border-purple-200 hover:bg-purple-100 transition-colors"
                  >
                    {lnk.label} →
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-2.5">
              <h3 className="font-serif text-lg font-bold text-stone-900 mb-2">
                Frequently Asked Questions
              </h3>
              {config.faqs.map((f, idx) => (
                <details
                  key={f.q}
                  open={idx === 0}
                  className="group rounded-2xl border border-stone-200 bg-stone-50/70 open:bg-white open:border-purple-200"
                >
                  <summary className="flex items-center justify-between gap-3 cursor-pointer list-none px-4 py-3 text-xs sm:text-sm font-bold text-stone-900">
                    <span>{f.q}</span>
                    <ChevronDown className="w-4 h-4 text-stone-500 flex-shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="px-4 pb-3.5 text-xs sm:text-sm text-stone-600 leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
