'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getImageUrl } from '@/lib/utils'

interface PreviewInfo {
  image: string
  startingPrice?: string
  count: number
}

interface Props {
  previews?: {
    kanchipuram?: PreviewInfo | null
    kubera?: PreviewInfo | null
    banarasi?: PreviewInfo | null
    linen?: PreviewInfo | null
    elampillai?: PreviewInfo | null
  }
}

export default function PickASilkDeck({ previews }: Props) {
  const deck = [
    {
      label: 'KANCHIPURAM',
      subtitle: 'Heirloom Bridal Zari',
      href: '/sarees?collection=kanchipuram',
      bg: 'bg-[#9E1933]',
      textAccent: 'text-rose-100',
      tilt: 'lg:-rotate-2',
      image: previews?.kanchipuram?.image,
      price: previews?.kanchipuram?.startingPrice,
    },
    {
      label: 'KUBERA PATTU',
      subtitle: 'Luminous Festive Pattu',
      href: '/sarees?collection=kubera-pattu',
      bg: 'bg-[#C48B28]',
      textAccent: 'text-amber-50',
      tilt: 'lg:rotate-1',
      image: previews?.kubera?.image,
      price: previews?.kubera?.startingPrice,
    },
    {
      label: 'BANARASI GOLD',
      subtitle: 'Katan Brocade Weaves',
      href: '/sarees?collection=banarasi',
      bg: 'bg-[#0F6948]',
      textAccent: 'text-emerald-50',
      tilt: 'lg:-rotate-1',
      image: previews?.banarasi?.image,
      price: previews?.banarasi?.startingPrice,
    },
    {
      label: 'ELAMPILLAI',
      subtitle: 'Soft Salem Pattu',
      href: '/elampillai-sarees',
      bg: 'bg-[#5B1648]',
      textAccent: 'text-purple-100',
      tilt: 'lg:rotate-2',
      image: previews?.elampillai?.image || previews?.kubera?.image,
      price: previews?.elampillai?.startingPrice,
    },
    {
      label: 'LINEN COTTON',
      subtitle: 'Breathable Daily Elegance',
      href: '/sarees?collection=linen-cotton',
      bg: 'bg-[#254463]',
      textAccent: 'text-sky-100',
      tilt: 'lg:-rotate-2',
      image: previews?.linen?.image,
      price: previews?.linen?.startingPrice,
    },
  ]

  return (
    <section
      aria-labelledby="pick-a-silk-heading"
      className="py-12 sm:py-16 bg-white border-b border-stone-200/80 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4A0E1C] mb-1.5">
              Every Silk, On The Rail
            </p>
            <h2
              id="pick-a-silk-heading"
              className="font-serif text-2xl sm:text-4xl font-bold tracking-tight text-stone-950"
            >
              Pick a <span className="text-[#B8860B]">Silk</span>
            </h2>
          </div>
          <Link
            href="/sarees"
            className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A0E1C] hover:text-[#B8860B] transition-colors self-start sm:self-auto"
          >
            Browse Full Collection →
          </Link>
        </div>

        {/* Fanned Vibrant Jewel-Tone Card Rail */}
        <div className="flex lg:grid lg:grid-cols-5 gap-4 overflow-x-auto lg:overflow-visible pb-4 pt-2 no-scrollbar snap-x snap-mandatory" style={{ scrollbarWidth: 'none' }}>
          {deck.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className={`group snap-start flex-shrink-0 w-[68vw] sm:w-[230px] lg:w-auto relative rounded-3xl ${card.bg} ${card.tilt} hover:rotate-0 hover:-translate-y-2 hover:z-20 transition-all duration-300 overflow-hidden shadow-lg hover:shadow-2xl min-h-[290px] sm:min-h-[330px] flex flex-col justify-between p-4 sm:p-5 text-white`}
            >
              {/* Giant Condensed Backdrop Label matching the Reel */}
              <div className="relative z-10 min-h-[56px] flex flex-col justify-start">
                <span className="block font-sans font-black text-lg xl:text-xl tracking-tight leading-tight uppercase whitespace-nowrap">
                  {card.label}
                </span>
                <span className={`block text-[11px] font-medium mt-1 opacity-90 ${card.textAccent}`}>
                  {card.subtitle}
                </span>
              </div>

              {/* Framed Saree Portrait */}
              <div className="relative z-10 mt-3 flex-1 flex items-end justify-center">
                <div className="w-full h-[175px] sm:h-[195px] rounded-2xl overflow-hidden bg-black/15 ring-1 ring-white/25 shadow-inner">
                  <img
                    src={getImageUrl(card.image || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80')}
                    alt={card.label}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    onError={(e) => {
                      const img = e.currentTarget as HTMLImageElement
                      img.onerror = null
                      img.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
                    }}
                  />
                </div>
              </div>

              {/* Bottom CTA Footer */}
              <div className="relative z-10 mt-3 flex items-center justify-between text-xs font-bold">
                <span>{card.price ? `From ${card.price}` : 'Shop Now'}</span>
                <span className="w-7 h-7 rounded-full bg-white/20 group-hover:bg-white group-hover:text-stone-950 flex items-center justify-center transition-colors">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <p className="text-center text-xs font-serif italic text-stone-500 mt-4 sm:hidden">
          Every silk, on the rail — swipe to explore
        </p>
      </div>
    </section>
  )
}
