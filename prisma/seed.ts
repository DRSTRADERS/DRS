import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding DRS TRADERS database...')

  // Create admin user
  const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 12)
  await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'admin@drstraders.com' },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL || 'admin@drstraders.com',
      password: hashedPassword,
      name: 'DRS Traders Owner',
      role: 'admin',
    },
  })

  await prisma.user.upsert({
    where: { email: 'rameshganesan338@gmail.com' },
    update: { phone: '6374966736', role: 'admin' },
    create: {
      email: 'rameshganesan338@gmail.com',
      phone: '6374966736',
      password: hashedPassword,
      name: 'Ramesh Ganesan',
      role: 'admin',
    },
  })
  console.log('✅ Admin users created')

  // Create saree products
  const sarees = [
    {
      title: 'Kanchipuram Pure Silk Saree - Red & Gold',
      slug: 'kanchipuram-pure-silk-saree-red-gold',
      category: 'saree',
      subcategory: 'silk',
      description: 'Exquisite Kanchipuram pure silk saree with traditional zari work. Perfect for weddings and festivals. The rich red color with gold zari borders makes this a timeless piece.',
      specs: JSON.stringify({ fabric: 'Pure Silk', length: '6.3 meters', blouseLength: '0.8 meters', weight: '900g', washCare: 'Dry Clean Only', origin: 'Kanchipuram, Tamil Nadu' }),
      careUsage: 'Dry clean only. Store in muslin cloth. Avoid direct sunlight.',
      price: 4999,
      mrp: 7500,
      sku: 'SAR-SILK-001',
      stock: 15,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80',
        'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80',
      ]),
      variants: JSON.stringify([{ color: 'Red & Gold', pattern: 'Traditional Zari' }, { color: 'Blue & Gold', pattern: 'Traditional Zari' }, { color: 'Green & Gold', pattern: 'Traditional Zari' }]),
      tags: JSON.stringify(['silk', 'wedding', 'kanchipuram', 'premium']),
      rating: 4.8,
      reviewCount: 124,
      isBestseller: true,
      isFeatured: true,
    },
    {
      title: 'Banarasi Silk Saree - Maroon Floral',
      slug: 'banarasi-silk-saree-maroon-floral',
      category: 'saree',
      subcategory: 'silk',
      description: 'Authentic Banarasi silk saree with intricate floral motifs. Woven with fine silk threads and metallic zari. Ideal for weddings, receptions, and festive occasions.',
      specs: JSON.stringify({ fabric: 'Banarasi Silk', length: '6.3 meters', blouseLength: '0.8 meters', weight: '850g', washCare: 'Dry Clean Only', origin: 'Varanasi, UP' }),
      careUsage: 'Dry clean only. Store in muslin cloth.',
      price: 3799,
      mrp: 5999,
      sku: 'SAR-BAN-001',
      stock: 12,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1600359753938-87d54fb8f2b3?w=600&q=80',
        'https://images.unsplash.com/photo-1594938298603-c8148c4b4357?w=600&q=80',
      ]),
      variants: JSON.stringify([{ color: 'Maroon', pattern: 'Floral Zari' }, { color: 'Navy Blue', pattern: 'Floral Zari' }, { color: 'Purple', pattern: 'Floral Zari' }]),
      tags: JSON.stringify(['banarasi', 'silk', 'wedding', 'floral']),
      rating: 4.6,
      reviewCount: 87,
      isBestseller: true,
      isFeatured: false,
    },
    {
      title: 'Soft Cotton Daily Wear Saree - Pastel Blue',
      slug: 'soft-cotton-daily-wear-saree-pastel-blue',
      category: 'saree',
      subcategory: 'cotton',
      description: 'Comfortable soft cotton saree perfect for daily wear. Lightweight and breathable, ideal for summer. Simple yet elegant design that suits all occasions.',
      specs: JSON.stringify({ fabric: 'Pure Cotton', length: '6 meters', blouseLength: '0.8 meters', weight: '350g', washCare: 'Machine Washable', origin: 'Salem, Tamil Nadu' }),
      careUsage: 'Machine wash with cold water. Do not bleach. Tumble dry low.',
      price: 699,
      mrp: 1099,
      sku: 'SAR-COT-001',
      stock: 50,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1617627143233-4bff9d8c2c8e?w=600&q=80',
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80',
      ]),
      variants: JSON.stringify([{ color: 'Pastel Blue', pattern: 'Plain' }, { color: 'Mint Green', pattern: 'Plain' }, { color: 'Peach', pattern: 'Plain' }, { color: 'Lavender', pattern: 'Plain' }]),
      tags: JSON.stringify(['cotton', 'daily wear', 'comfortable', 'lightweight']),
      rating: 4.4,
      reviewCount: 256,
      isBestseller: true,
      isFeatured: false,
    },
    {
      title: 'Designer Organza Saree - Pink Butterfly Print',
      slug: 'designer-organza-saree-pink-butterfly',
      category: 'saree',
      subcategory: 'designer',
      description: 'Trendy organza saree with beautiful butterfly print. Perfect for parties, get-togethers, and festive occasions. The sheer fabric with bold prints makes it a style statement.',
      specs: JSON.stringify({ fabric: 'Organza', length: '6 meters', blouseLength: '0.8 meters', weight: '400g', washCare: 'Hand Wash / Dry Clean', occasion: 'Party / Festive' }),
      careUsage: 'Hand wash gently or dry clean. Do not wring.',
      price: 1899,
      mrp: 2999,
      sku: 'SAR-ORG-001',
      stock: 20,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80',
        'https://images.unsplash.com/photo-1600359753938-87d54fb8f2b3?w=600&q=80',
      ]),
      variants: JSON.stringify([{ color: 'Pink', pattern: 'Butterfly Print' }, { color: 'Yellow', pattern: 'Butterfly Print' }, { color: 'White', pattern: 'Butterfly Print' }]),
      tags: JSON.stringify(['organza', 'designer', 'party', 'trendy']),
      rating: 4.5,
      reviewCount: 63,
      isBestseller: false,
      isFeatured: true,
    },
    {
      title: 'Linen Cotton Saree - Earthy Brown Stripes',
      slug: 'linen-cotton-saree-earthy-brown-stripes',
      category: 'saree',
      subcategory: 'linen',
      description: 'Eco-friendly linen cotton blend saree with earthy brown stripes. Breathable, sustainable, and stylish. Perfect for office wear and casual occasions.',
      specs: JSON.stringify({ fabric: 'Linen Cotton Blend', length: '6.3 meters', blouseLength: '0.8 meters', weight: '450g', washCare: 'Machine Washable', occasion: 'Office / Casual' }),
      careUsage: 'Machine wash with gentle cycle. Iron on medium heat.',
      price: 1299,
      mrp: 1999,
      sku: 'SAR-LIN-001',
      stock: 30,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1594938298603-c8148c4b4357?w=600&q=80',
        'https://images.unsplash.com/photo-1617627143233-4bff9d8c2c8e?w=600&q=80',
      ]),
      variants: JSON.stringify([{ color: 'Brown Stripes', pattern: 'Striped' }, { color: 'Indigo Stripes', pattern: 'Striped' }, { color: 'Natural White', pattern: 'Plain' }]),
      tags: JSON.stringify(['linen', 'eco-friendly', 'office wear', 'casual']),
      rating: 4.3,
      reviewCount: 45,
      isBestseller: false,
      isFeatured: false,
    },
    {
      title: 'Wedding Special Pattu Saree - Deep Purple',
      slug: 'wedding-special-pattu-saree-deep-purple',
      category: 'saree',
      subcategory: 'silk',
      description: 'Stunning pure pattu (silk) saree in regal deep purple with contrast gold border. Perfect for weddings, engagements, and grand celebrations. Comes with matching blouse piece.',
      specs: JSON.stringify({ fabric: 'Pure Pattu Silk', length: '6.3 meters', blouseLength: '1 meter', weight: '950g', washCare: 'Dry Clean Only', origin: 'Dharmavaram, AP' }),
      careUsage: 'Dry clean only. Store separately in cotton cloth.',
      price: 6499,
      mrp: 9999,
      sku: 'SAR-PAT-001',
      stock: 8,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80',
        'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80',
      ]),
      variants: JSON.stringify([{ color: 'Deep Purple & Gold', pattern: 'Traditional' }, { color: 'Bottle Green & Gold', pattern: 'Traditional' }]),
      tags: JSON.stringify(['pattu', 'silk', 'wedding', 'premium', 'bridal']),
      rating: 4.9,
      reviewCount: 34,
      isBestseller: true,
      isFeatured: true,
    },
    {
      title: 'Chiffon Party Saree - Rose Gold Sequins',
      slug: 'chiffon-party-saree-rose-gold-sequins',
      category: 'saree',
      subcategory: 'designer',
      description: 'Glamorous chiffon saree adorned with rose gold sequins. Perfect for evening parties, cocktail functions, and festive nights. The shimmering fabric creates a magical look under lights.',
      specs: JSON.stringify({ fabric: 'Chiffon with Sequin Embellishment', length: '6 meters', blouseLength: '0.8 meters', weight: '500g', washCare: 'Dry Clean Only', occasion: 'Party / Festive' }),
      careUsage: 'Dry clean only. Handle sequins gently.',
      price: 2499,
      mrp: 3999,
      sku: 'SAR-CHF-001',
      stock: 18,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1600359753938-87d54fb8f2b3?w=600&q=80',
        'https://images.unsplash.com/photo-1617627143233-4bff9d8c2c8e?w=600&q=80',
      ]),
      variants: JSON.stringify([{ color: 'Rose Gold', pattern: 'Sequin Embellished' }, { color: 'Silver', pattern: 'Sequin Embellished' }, { color: 'Champagne', pattern: 'Sequin Embellished' }]),
      tags: JSON.stringify(['chiffon', 'party', 'sequins', 'glamorous']),
      rating: 4.6,
      reviewCount: 72,
      isBestseller: false,
      isFeatured: true,
    },
    {
      title: 'Pure Cotton Kalamkari Saree - Ethnic Art Print',
      slug: 'pure-cotton-kalamkari-saree-ethnic-art-print',
      category: 'saree',
      subcategory: 'cotton',
      description: 'Beautiful hand-painted Kalamkari art on pure cotton. Each saree features unique traditional motifs inspired by nature and mythology. A piece of art you can wear.',
      specs: JSON.stringify({ fabric: 'Pure Cotton', length: '6 meters', blouseLength: '0.8 meters', weight: '380g', washCare: 'Hand Wash Cold', origin: 'Andhra Pradesh' }),
      careUsage: 'Hand wash separately in cold water. Colors may slightly bleed initially.',
      price: 1499,
      mrp: 2299,
      sku: 'SAR-KAL-001',
      stock: 22,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1594938298603-c8148c4b4357?w=600&q=80',
        'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80',
      ]),
      variants: JSON.stringify([{ color: 'Rust & Black', pattern: 'Kalamkari Art' }, { color: 'Indigo & Red', pattern: 'Kalamkari Art' }]),
      tags: JSON.stringify(['kalamkari', 'handpainted', 'ethnic', 'artisan']),
      rating: 4.7,
      reviewCount: 58,
      isBestseller: false,
      isFeatured: false,
    },
  ]

  for (const saree of sarees) {
    await prisma.product.upsert({
      where: { slug: saree.slug },
      update: {},
      create: saree,
    })
  }
  console.log('✅ Saree products seeded')

  // Create cocopeat products
  const coco = [
    {
      title: 'Cocopeat Block 5 kg — Premium Grade',
      slug: 'cocopeat-block-5kg-premium',
      category: 'cocopeat',
      subcategory: '5kg',
      description: 'High-quality cocopeat block (5kg) expands to 70–80 litres of growing medium. Ideal for home gardens, terrace gardens, raised beds, and potted plants. pH balanced and RO washed.',
      specs: JSON.stringify({ weight: '5 kg (dry)', expandedVolume: '70-80 litres', EC: '<0.5 mS/cm', pH: '5.8-6.5', moisture: '<20%', grade: 'Premium', application: 'Home Garden, Terrace, Pots' }),
      careUsage: 'Soak in water for 30-45 minutes. Break apart gently. Mix with soil or use standalone as growing medium. Excellent water retention.',
      price: 299,
      mrp: 399,
      sku: 'CCP-5KG-001',
      stock: 200,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80',
        'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&q=80',
      ]),
      variants: JSON.stringify([{ packSize: '5 kg', grade: 'Premium' }]),
      tags: JSON.stringify(['cocopeat', 'home garden', '5kg', 'soil amendment']),
      rating: 4.7,
      reviewCount: 312,
      isBestseller: true,
      isFeatured: true,
    },
    {
      title: 'Cocopeat Block 10 kg — Premium Grade',
      slug: 'cocopeat-block-10kg-premium',
      category: 'cocopeat',
      subcategory: '10kg',
      description: 'Premium cocopeat block (10kg) expands to 140–160 litres. Perfect for medium-scale gardening, nurseries, and small farms. Consistent quality with low EC and balanced pH.',
      specs: JSON.stringify({ weight: '10 kg (dry)', expandedVolume: '140-160 litres', EC: '<0.5 mS/cm', pH: '5.8-6.5', moisture: '<20%', grade: 'Premium', application: 'Nursery, Small Farm, Raised Beds' }),
      careUsage: 'Soak in water for 45-60 minutes. Great for growing vegetables, herbs, and flowering plants.',
      price: 549,
      mrp: 749,
      sku: 'CCP-10KG-001',
      stock: 150,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&q=80',
        'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80',
      ]),
      variants: JSON.stringify([{ packSize: '10 kg', grade: 'Premium' }]),
      tags: JSON.stringify(['cocopeat', 'nursery', '10kg', 'garden']),
      rating: 4.8,
      reviewCount: 189,
      isBestseller: true,
      isFeatured: false,
    },
    {
      title: 'Cocopeat Block 20 kg — Farm Grade',
      slug: 'cocopeat-block-20kg-farm-grade',
      category: 'cocopeat',
      subcategory: '20kg',
      description: 'Farm-grade cocopeat block (20kg) for large-scale farming, commercial nurseries, and hydroponic setups. Sourced directly from coconut husks in Tamil Nadu. Bulk quantity available.',
      specs: JSON.stringify({ weight: '20 kg (dry)', expandedVolume: '280-320 litres', EC: '<0.5 mS/cm', pH: '5.8-6.8', moisture: '<20%', grade: 'Farm Grade', application: 'Commercial Farm, Hydroponics, Large Nursery' }),
      careUsage: 'Ideal for commercial cultivation. Excellent drainage and aeration properties.',
      price: 999,
      mrp: 1399,
      sku: 'CCP-20KG-001',
      stock: 100,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80',
        'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&q=80',
      ]),
      variants: JSON.stringify([{ packSize: '20 kg', grade: 'Farm Grade' }]),
      tags: JSON.stringify(['cocopeat', 'farm', '20kg', 'commercial', 'hydroponics']),
      rating: 4.6,
      reviewCount: 94,
      isBestseller: false,
      isFeatured: true,
    },
    {
      title: 'Cocopeat Bulk Bag 50 kg — Industrial Grade',
      slug: 'cocopeat-bulk-bag-50kg-industrial',
      category: 'cocopeat',
      subcategory: 'bulk',
      description: 'Industrial-grade cocopeat in 50kg bulk bags. Best value for large farms, greenhouse operators, and agri-businesses. Consistent quality tested in our Salem facility. Pan-India delivery available.',
      specs: JSON.stringify({ weight: '50 kg', EC: '<1.0 mS/cm', pH: '5.5-7.0', moisture: '<20%', grade: 'Industrial', packaging: '50 kg HDPE bag', application: 'Greenhouse, Large Farm, Export' }),
      careUsage: 'For professional agricultural use. Ideal for hydroponics, tissue culture, and large-scale vegetable farming.',
      price: 2199,
      mrp: 2999,
      sku: 'CCP-50KG-001',
      stock: 50,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&q=80',
        'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80',
      ]),
      variants: JSON.stringify([{ packSize: '50 kg', grade: 'Industrial' }]),
      tags: JSON.stringify(['cocopeat', 'bulk', '50kg', 'industrial', 'wholesale']),
      rating: 4.5,
      reviewCount: 41,
      isBestseller: false,
      isFeatured: false,
    },
  ]

  for (const c of coco) {
    await prisma.product.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    })
  }
  console.log('✅ Cocopeat products seeded')

  // Seed WhatsApp templates
  const templates = [
    {
      name: 'order_confirmation',
      title: 'Order Confirmation',
      body: `Hi {{customer_name}}! 🎉

Your order has been placed successfully!

📦 Order ID: {{order_id}}
🛍️ Items: {{items_summary}}
💰 Total: ₹{{total}}
📍 Shipping to: {{city}}, {{pincode}}

Estimated delivery: {{delivery_estimate}}

Track your order: {{tracking_link}}

Thank you for shopping with DRS TRADERS! 🌟
For support: +91 6374966736`,
      isActive: true,
    },
    {
      name: 'order_shipped',
      title: 'Order Shipped',
      body: `Hi {{customer_name}}! 🚚

Great news! Your order is on its way!

📦 Order ID: {{order_id}}
🚀 Courier: {{courier_name}}
🔍 Tracking: {{tracking_number}}

Track your order: {{tracking_link}}

Expected delivery: {{delivery_estimate}}

DRS TRADERS | Salem, Tamil Nadu
📞 +91 6374966736`,
      isActive: true,
    },
    {
      name: 'out_for_delivery',
      title: 'Out for Delivery',
      body: `Hi {{customer_name}}! 🎁

Your order is out for delivery today!

📦 Order ID: {{order_id}}
📍 Delivery to: {{address}}

Please keep your phone handy. Our delivery partner will contact you.

Track: {{tracking_link}}

DRS TRADERS | +91 6374966736`,
      isActive: true,
    },
    {
      name: 'delivered',
      title: 'Order Delivered',
      body: `Hi {{customer_name}}! ✅

Your order has been delivered!

📦 Order ID: {{order_id}}

We hope you love your purchase! 💕

Please share your feedback and rate us:
⭐⭐⭐⭐⭐

Shop again: {{shop_link}}

DRS TRADERS | +91 6374966736
📸 Tag us @drs_traders`,
      isActive: true,
    },
  ]

  for (const t of templates) {
    await prisma.whatsAppTemplate.upsert({
      where: { name: t.name },
      update: {},
      create: t,
    })
  }
  console.log('✅ WhatsApp templates seeded')

  // Seed site settings
  const settings = [
    { key: 'phone', value: '6374966736' },
    { key: 'whatsapp', value: '6374966736' },
    { key: 'email', value: 'drstraders07@gmail.com' },
    { key: 'instagram', value: '@drs_traders' },
    { key: 'location', value: 'Salem, Tamil Nadu' },
    { key: 'gst_number', value: 'YOUR_GST_NUMBER' },
    { key: 'shipping_standard_days', value: '5-7' },
    { key: 'shipping_express_days', value: '2-3' },
    { key: 'shipping_free_above', value: '999' },
    { key: 'shipping_standard_fee', value: '79' },
    { key: 'shipping_express_fee', value: '149' },
    { key: 'cod_enabled', value: 'true' },
    { key: 'razorpay_mode', value: 'test' },
    { key: 'whatsapp_notifications_enabled', value: 'true' },
    { key: 'whatsapp_owner_number', value: '916374966736' },
    { key: 'return_days', value: '7' },
    { key: 'about_text', value: 'DRS TRADERS is a trusted name in Salem, Tamil Nadu, offering premium sarees and high-quality cocopeat across India. We believe in quality, trust, and customer satisfaction.' },
  ]

  for (const s of settings) {
    await prisma.siteSettings.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    })
  }
  console.log('✅ Site settings seeded')

  // Seed banners
  await prisma.banner.upsert({
    where: { id: 'banner-hero-1' },
    update: { link: '/clothes' },
    create: {
      id: 'banner-hero-1',
      type: 'hero',
      title: 'Festival Saree Edit 2025',
      subtitle: 'Discover exquisite sarees for every occasion',
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1200&q=80',
      link: '/clothes',
      ctaText: 'Shop Sarees',
      order: 1,
    },
  })

  await prisma.banner.upsert({
    where: { id: 'banner-hero-2' },
    update: { link: '/coconut-products' },
    create: {
      id: 'banner-hero-2',
      type: 'hero',
      title: 'Premium Cocopeat for Gardens & Farms',
      subtitle: 'Sourced from Tamil Nadu — Delivered Pan-India',
      image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&q=80',
      link: '/coconut-products',
      ctaText: 'Shop Cocopeat',
      order: 2,
    },
  })
  console.log('✅ Banners seeded')

  console.log('\n🎉 Database seeded successfully!')
  console.log('\nAdmin Login:')
  console.log(`  Email: ${process.env.ADMIN_EMAIL || 'admin@drstraders.com'}`)
  console.log(`  Password: ${process.env.ADMIN_PASSWORD || 'Admin@123'}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
