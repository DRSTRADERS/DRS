import Link from 'next/link'

const categories = [
  { title: 'Silk Clothes & Sarees', icon: '✨', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&q=80', href: '/clothes?subcategory=silk', theme: 'saree', count: '50+ styles' },
  { title: 'Cotton Wear', icon: '🌸', image: 'https://images.unsplash.com/photo-1617627143233-4bff9d8c2c8e?w=400&q=80', href: '/clothes?subcategory=cotton', theme: 'saree', count: 'Daily wear' },
  { title: 'Designer Clothes', icon: '💎', image: 'https://images.unsplash.com/photo-1600359753938-87d54fb8f2b3?w=400&q=80', href: '/clothes?subcategory=designer', theme: 'saree', count: 'Party & festive' },
  { title: 'Wedding Collection', icon: '👰', image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=400&q=80', href: '/clothes?occasion=wedding', theme: 'saree', count: 'Bridal collection' },
  { title: 'Cocopeat 5kg', icon: '🌱', image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&q=80', href: '/coconut-products?subcategory=5kg', theme: 'cocopeat', count: 'Home garden' },
  { title: 'Cocopeat 10kg', icon: '🥥', image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=400&q=80', href: '/coconut-products?subcategory=10kg', theme: 'cocopeat', count: 'Nursery grade' },
  { title: 'Cocopeat 20kg', icon: '🏕️', image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&q=80', href: '/coconut-products?subcategory=20kg', theme: 'cocopeat', count: 'Farm grade' },
  { title: 'Bulk Coconut Products', icon: '🚛', image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=400&q=80', href: '/coconut-products?subcategory=bulk', theme: 'cocopeat', count: 'Wholesale' },
]

export default function CategoryGrid() {
  return (
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="section-title">Shop by Category</h2>
          <p className="text-gray-500 mt-2">Explore our complete collection of clothes and coconut products</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 perspective-1000">
          {categories.map((cat) => (
            <Link key={cat.title} href={cat.href} className="group relative rounded-2xl overflow-hidden shadow-3d hover:shadow-[0_40px_60px_-15px_rgba(0,0,0,0.3)] transition-all duration-500 hover:-translate-y-2 hover:[transform:rotateY(-5deg)_rotateX(5deg)] transform-gpu">
              <div className="aspect-square relative bg-gray-200">
                <img src={cat.image} alt={cat.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" loading="lazy" />
                <div className={`absolute inset-0 ${ cat.theme === 'saree' ? 'bg-gradient-to-t from-purple-900/80 via-purple-900/20 to-transparent' : 'bg-gradient-to-t from-green-900/80 via-green-900/20 to-transparent' }`} />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <div className="text-xl mb-1">{cat.icon}</div>
                <div className="text-white font-semibold text-sm leading-tight">{cat.title}</div>
                <div className="text-white/70 text-xs mt-0.5">{cat.count}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
