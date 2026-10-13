'use client'
import Image from 'next/image'
import Link from 'next/link'
import { Star, ShoppingCart, Heart } from 'lucide-react'
import { Product } from '@/types'
import { formatPrice, getDiscountPercent, parseJSON, getImageUrl } from '@/lib/utils'
import { useCartStore } from '@/store/cart'
import { useState, MouseEvent } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem, openCart } = useCartStore()
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [addedToCart, setAddedToCart] = useState(false)

  // 3D Tilt Effect Setup
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 })
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 })

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['10deg', '-10deg'])
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-10deg', '10deg'])

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const width = rect.width
    const height = rect.height
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    const xPct = mouseX / width - 0.5
    const yPct = mouseY / height - 0.5
    x.set(xPct)
    y.set(yPct)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  const images = parseJSON<string[]>(product.images, [])
  const variants = parseJSON<any[]>(product.variants, [])
  const discount = product.mrp ? getDiscountPercent(product.price, product.mrp) : 0
  const isSaree = product.category === 'saree' || product.category === 'clothes'

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    addItem({
      productId: product.id,
      title: product.title,
      price: product.price,
      image: images[0] || '',
      quantity: 1,
      slug: product.slug,
      category: product.category,
    })
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  return (
    <motion.div 
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className={`product-card card overflow-hidden group relative transform-gpu hover:shadow-3d transition-shadow duration-300 ${
        isSaree ? 'hover:shadow-saree border border-transparent hover:border-pink-200' : 'hover:shadow-cocopeat border border-transparent hover:border-green-200'
      }`}
    >
      <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity z-0 pointer-events-none rounded-2xl" />
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
        {product.isBestseller && <span className="badge-bestseller">🔥 Bestseller</span>}
        {discount > 0 && <span className="badge-discount">{discount}% OFF</span>}
        {product.stock < 10 && product.stock > 0 && (
          <span className="inline-flex items-center px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">Low Stock</span>
        )}
      </div>

      {/* Wishlist */}
      <button
        onClick={(e) => { e.preventDefault(); setIsWishlisted(!isWishlisted) }}
        className="absolute top-3 right-3 z-10 p-1.5 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-colors"
      >
        <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
      </button>

      {/* Image */}
      <Link href={`/products/${product.slug}`}>
        <motion.div 
          style={{ transform: "translateZ(30px)" }}
          className={`relative w-full overflow-hidden bg-gray-100 rounded-t-2xl shadow-inner ${isSaree ? 'aspect-[3/4]' : 'aspect-square'}`}
        >
          <img
            src={getImageUrl(images[0] || '')}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = isSaree
                ? 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
                : 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80'
            }}
          />
          {/* Category Tag */}
          <div className={`absolute bottom-2 left-2 px-2 py-1 rounded-lg text-white text-xs font-medium ${
            isSaree ? 'saree-gradient' : 'cocopeat-gradient'
          }`}>
            {product.subcategory || product.category}
          </div>
        </motion.div>
      </Link>

      {/* Content */}
      <motion.div style={{ transform: "translateZ(40px)" }} className="p-3 sm:p-4 bg-white rounded-b-2xl shadow-[inset_0_1px_3px_rgba(0,0,0,0.05)]">
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-medium text-gray-900 text-sm sm:text-base line-clamp-2 hover:text-brand-600 transition-colors mb-2">
            {product.title}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-3.5 h-3.5 ${
                  star <= Math.round(product.rating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-gray-200'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500">({product.reviewCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className={`font-bold text-base sm:text-lg ${
            isSaree ? 'text-saree-primary' : 'text-cocopeat-primary'
          }`}>
            {formatPrice(product.price)}
          </span>
          {product.mrp && product.mrp > product.price && (
            <span className="text-xs text-gray-400 line-through">{formatPrice(product.mrp)}</span>
          )}
        </div>

        {/* Variation Swatches */}
        {Array.isArray(variants) && variants.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            {variants.slice(0, 4).map((v, i) => {
              const labelStr = typeof v === 'string' ? v : (v?.label || v?.color || '');
              const thumb = typeof v === 'object' ? ((v?.images && v?.images[0]) || v?.image) : null;
              if (thumb) {
                 return <img key={i} src={getImageUrl(thumb)} className="w-5 h-5 rounded-full object-cover border border-gray-200 shadow-sm" title={labelStr} onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }} />
              }
              return <span key={i} className="px-1.5 py-0.5 bg-gray-100 text-[10px] font-medium rounded border border-gray-200 text-gray-600 truncate max-w-[60px]" title={labelStr}>{labelStr}</span>
            })}
            {variants.length > 4 && <span className="text-[10px] font-medium text-gray-400">+{variants.length - 4} more</span>}
          </div>
        )}

        {/* Action Button */}
        {Array.isArray(variants) && variants.length > 0 ? (
          <Link
            href={`/products/${product.slug}`}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 border-2 ${
              product.stock === 0
                ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed pointer-events-none'
                : isSaree
                  ? 'border-saree-primary text-saree-primary hover:bg-saree-primary hover:text-white hover:shadow-saree'
                  : 'border-cocopeat-primary text-cocopeat-primary hover:bg-cocopeat-primary hover:text-white hover:shadow-cocopeat'
            }`}
          >
            {product.stock === 0 ? 'Out of Stock' : 'Buy'}
          </Link>
        ) : (
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              product.stock === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : addedToCart
                ? 'bg-green-500 text-white'
                : isSaree
                ? 'saree-gradient text-white hover:opacity-90 hover:shadow-saree hover:-translate-y-0.5'
                : 'cocopeat-gradient text-white hover:opacity-90 hover:shadow-cocopeat hover:-translate-y-0.5'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            {product.stock === 0 ? 'Out of Stock' : addedToCart ? '✓ Added!' : 'Buy'}
          </button>
        )}
      </motion.div>
    </motion.div>
  )
}
