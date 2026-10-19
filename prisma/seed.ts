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

  // Note: Fake demo products removed per owner request. Products are created via the Admin Console.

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
