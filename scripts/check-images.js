const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const banners = await prisma.banner.findMany({ select: { id: true, title: true, type: true, image: true } });
  console.log('BANNERS:', banners.map(b => ({
    id: b.id,
    type: b.type,
    title: b.title,
    imgLen: b.image ? b.image.length : 0,
    isBase64: b.image ? b.image.startsWith('data:') : false
  })));

  const products = await prisma.product.findMany({ select: { id: true, title: true, images: true } });
  const base64Prods = products.filter(p => p.images && p.images.includes('data:image'));
  console.log('Products with base64 images:', base64Prods.length);
  for (const p of base64Prods) {
    console.log(' - Product:', p.id, p.title, 'images len:', p.images.length);
  }
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
