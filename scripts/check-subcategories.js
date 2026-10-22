const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const products = await prisma.product.findMany({});
  console.log('Total products:', products.length);
  for (const p of products) {
    console.log(JSON.stringify({ id: p.id, title: p.title, category: p.category, subcategory: p.subcategory, isActive: p.isActive }));
  }
}
main().catch(console.error).finally(() => prisma.$disconnect());
