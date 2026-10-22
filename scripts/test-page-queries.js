const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function normalizeCoconutSubcategory(raw) {
  const val = Array.isArray(raw) ? raw[0] : raw
  const s = (val || '').toLowerCase().trim().replace(/_/g, '-').replace(/\s+/g, '-')
  if (!s) return ''

  if (['cocopeat-powder', 'powder', 'loose-cocopeat', 'growing-medium'].some(k => s === k || s.includes('powder'))) {
    return 'cocopeat-powder'
  }
  if (['coconut-oil', 'oil', 'cold-pressed', 'virgin-coconut-oil'].some(k => s === k || s.includes('oil'))) {
    return 'coconut-oil'
  }
  if (['coconut-scrubber', 'scrubber', 'scrubbers', 'scrub', 'coir', 'brush'].some(k => s === k || s.includes('scrub') || s.includes('coir'))) {
    return 'coconut-scrubber'
  }
  if (
    ['cocopeat-bricks', 'cocopeat-brick', 'brick', 'bricks', 'block', 'blocks', '5kg', '10kg', '20kg', 'bulk', 'cocopeat', 'cocopeat-block'].some(
      (k) => s === k || s.includes(k)
    )
  ) {
    return 'cocopeat-bricks'
  }
  if (['coconut', 'raw-coconut', 'fresh-coconut', 'coconuts', 'pooja-coconut'].some((k) => s === k || s.includes('coconut'))) {
    return 'coconut'
  }

  return s
}

function normalizeClothesSubcategory(raw) {
  const val = Array.isArray(raw) ? raw[0] : raw
  const s = (val || '').toLowerCase().trim().replace(/_/g, '-').replace(/\s+/g, '-')
  if (!s) return ''
  if (['shirt', 'shirts'].includes(s) || s.includes('shirt')) return 'shirt'
  if (['pant', 'pants', 'trouser', 'trousers', 'chino', 'chinos'].some(k => s === k || s.includes(k))) return 'pant'
  if (['vesti', 'vestis', 'veshti', 'veshtis', 'dhoti', 'dhotis'].some(k => s === k || s.includes(k))) return 'vesti'
  if (
    [
      'saree',
      'sarees',
      'silk',
      'cotton',
      'designer',
      'pattu',
      'linen',
      'wedding',
      'silk-saree',
      'cotton-saree',
      'pattu-saree',
      'kanchipuram',
      'banarasi',
    ].includes(s) ||
    s.includes('saree') ||
    s.includes('pattu')
  ) {
    return 'saree'
  }
  return s
}

async function testCoconut(subParam) {
  const baseCategoryWhere = {
    isActive: true,
    OR: [
      { category: { in: ['coconut_products', 'cocopeat', 'Coconut Products', 'Cocopeat', 'coconut', 'Coconut', 'COCONUT'] } },
      { subcategory: { in: ['cocopeat-bricks', 'cocopeat-powder', 'coconut', 'coconut-oil', 'coconut-scrubber', 'Cocopeat Bricks', 'Cocopeat Powder', 'Coconut', 'Coconut Oil', 'Coconut Scrubber', '5kg', '10kg', '20kg', 'bulk'] } }
    ]
  }

  const activeSub = normalizeCoconutSubcategory(subParam)
  const andConditions = [
    { isActive: true },
    baseCategoryWhere,
  ]

  if (activeSub) {
    if (activeSub === 'cocopeat-bricks') {
      andConditions.push({
        OR: [
          { subcategory: { in: ['Cocopeat Bricks', 'cocopeat-bricks', 'brick', 'bricks', 'block', 'blocks', '5kg', '10kg', '20kg', 'bulk'] } },
          { subcategory: { contains: 'brick', mode: 'insensitive' } },
          { subcategory: { contains: 'block', mode: 'insensitive' } },
          { title: { contains: 'brick', mode: 'insensitive' } },
          { title: { contains: 'block', mode: 'insensitive' } },
          { title: { contains: '5kg', mode: 'insensitive' } },
          { title: { contains: '10kg', mode: 'insensitive' } },
          { title: { contains: '20kg', mode: 'insensitive' } },
          { title: { contains: 'cocopeat', mode: 'insensitive' } },
        ],
        NOT: [
          { subcategory: { contains: 'powder', mode: 'insensitive' } },
          { subcategory: { contains: 'oil', mode: 'insensitive' } },
          { subcategory: { contains: 'scrub', mode: 'insensitive' } },
          { title: { contains: 'powder', mode: 'insensitive' } },
        ]
      })
    } else if (activeSub === 'cocopeat-powder') {
      andConditions.push({
        OR: [
          { subcategory: { in: ['Cocopeat Powder', 'cocopeat-powder', 'powder', 'loose-cocopeat'] } },
          { subcategory: { contains: 'powder', mode: 'insensitive' } },
          { title: { contains: 'powder', mode: 'insensitive' } },
          { tags: { contains: 'powder', mode: 'insensitive' } },
        ],
        NOT: [
          { subcategory: { contains: 'brick', mode: 'insensitive' } },
          { subcategory: { contains: 'block', mode: 'insensitive' } },
          { title: { contains: 'brick', mode: 'insensitive' } },
          { title: { contains: 'block', mode: 'insensitive' } },
        ]
      })
    }
  }

  const where = { AND: andConditions }
  const products = await prisma.product.findMany({ where })
  console.log(`coconut subParam "${subParam}" => activeSub "${activeSub}" => Found:`, products.map(p => `${p.title} (${p.subcategory})`))
}

async function testClothes(subParam) {
  const baseCategoryWhere = {
    isActive: true,
    OR: [
      { category: { in: ['clothes', 'saree', 'Clothes', 'Saree', 'CLOTHES', 'SAREE'] } },
      { subcategory: { in: ['shirt', 'saree', 'pant', 'vesti', 'Shirt', 'Saree', 'Pant', 'Vesti', 'silk', 'cotton', 'designer', 'linen', 'pattu', 'dhoti', 'veshti', 'trouser', 'chinos'] } }
    ]
  }

  const activeSub = normalizeClothesSubcategory(subParam)
  const andConditions = [
    { isActive: true },
    baseCategoryWhere,
  ]

  if (activeSub) {
    if (activeSub === 'shirt') {
      andConditions.push({
        OR: [
          { subcategory: { in: ['Shirt', 'shirt', 'SHIRT', 'shirts'] } },
          { subcategory: { contains: 'shirt', mode: 'insensitive' } },
          { title: { contains: 'shirt', mode: 'insensitive' } },
          { tags: { contains: 'shirt', mode: 'insensitive' } },
        ]
      })
    } else if (activeSub === 'saree') {
      andConditions.push({
        OR: [
          { subcategory: { in: ['Saree', 'saree', 'SAREE', 'sarees', 'silk', 'designer', 'linen', 'cotton', 'pattu'] } },
          { subcategory: { contains: 'saree', mode: 'insensitive' } },
          { title: { contains: 'saree', mode: 'insensitive' } },
          { title: { contains: 'pattu', mode: 'insensitive' } },
          { title: { contains: 'silk', mode: 'insensitive' } },
          { category: { in: ['saree', 'Saree', 'SAREE'] } },
          { tags: { contains: 'saree', mode: 'insensitive' } },
        ],
        NOT: [
          { subcategory: { in: ['Shirt', 'Pant', 'Vesti', 'shirt', 'pant', 'vesti'] } },
          { title: { contains: 'shirt', mode: 'insensitive' } },
          { title: { contains: 'pant', mode: 'insensitive' } },
          { title: { contains: 'trouser', mode: 'insensitive' } },
          { title: { contains: 'vesti', mode: 'insensitive' } },
          { title: { contains: 'dhoti', mode: 'insensitive' } },
        ]
      })
    }
  }

  const where = { AND: andConditions }
  const products = await prisma.product.findMany({ where })
  console.log(`clothes subParam "${subParam}" => activeSub "${activeSub}" => Found:`, products.map(p => `${p.title} (${p.subcategory})`))
}

async function run() {
  await testCoconut('cocopeat-bricks')
  await testCoconut('cocopeat-powder')
  await testClothes('saree')
  await testClothes('shirt')
  await testClothes('pant')
  await testClothes('vesti')
}

run().catch(console.error).finally(() => prisma.$disconnect());
