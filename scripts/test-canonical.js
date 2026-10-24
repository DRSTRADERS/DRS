function safeString(val) {
  if (Array.isArray(val)) return val.join(' ').toLowerCase();
  if (typeof val === 'string') return val.toLowerCase();
  return '';
}

function getCanonicalClothesSubcategory(product) {
  const sub = safeString(product.subcategory).trim();
  const title = safeString(product.title);
  const tags = safeString(product.tags);

  // 1. Direct subcategory check
  if (sub) {
    if (sub.includes('shirt')) return 'shirt';
    if (['pant', 'trouser', 'chino'].some((k) => sub.includes(k))) return 'pant';
    if (['vesti', 'veshti', 'dhoti'].some((k) => sub.includes(k))) return 'vesti';
    if (['saree', 'silk', 'pattu', 'cotton', 'designer', 'linen', 'kanchipuram', 'banarasi'].some((k) => sub.includes(k))) return 'saree';
  }

  // 2. Title & tags check (using word boundaries to avoid matching "elephant" as "pant")
  if (/\b(shirts?)\b/i.test(title) || tags.includes('shirt')) return 'shirt';
  if (/\b(pants?|trousers?|chinos?)\b/i.test(title) || tags.includes('pant')) return 'pant';
  if (/\b(vestis?|veshtis?|dhotis?)\b/i.test(title) || tags.includes('vesti') || tags.includes('dhoti')) return 'vesti';

  // Default for clothes
  return 'saree';
}

function getCanonicalCoconutSubcategory(product) {
  const sub = safeString(product.subcategory).trim();
  const title = safeString(product.title);
  const tags = safeString(product.tags);

  // 1. Direct subcategory check
  if (sub) {
    if (['powder', 'loose'].some((k) => sub.includes(k))) return 'cocopeat-powder';
    if (sub.includes('oil')) return 'coconut-oil';
    if (['scrub', 'coir', 'brush'].some((k) => sub.includes(k))) return 'coconut-scrubber';
    if (['brick', 'block', '5kg', '10kg', '20kg', 'bulk'].some((k) => sub.includes(k))) return 'cocopeat-bricks';
    if (sub === 'coconut' || sub === 'raw-coconut' || sub === 'fresh-coconut' || sub === 'raw coconut') return 'coconut';
    if (sub.includes('cocopeat')) return 'cocopeat-bricks';
  }

  // 2. Title & tags check
  if (/\b(powders?|loose)\b/i.test(title) || tags.includes('powder')) return 'cocopeat-powder';
  if (/\b(oils?|chekku|virgin\s+oil)\b/i.test(title) || tags.includes('oil')) return 'coconut-oil';
  if (/\b(scrubbers?|scrubs?|coir\s+scrub|brushes?)\b/i.test(title) || tags.includes('scrub') || tags.includes('coir')) return 'coconut-scrubber';
  if (/\b(bricks?|blocks?|5kg|10kg|20kg|bulk)\b/i.test(title)) return 'cocopeat-bricks';
  if (/\b(coconuts?)\b/i.test(title) && !title.includes('oil') && !title.includes('peat') && !title.includes('scrub')) return 'coconut';

  // Default for coconut products
  return 'cocopeat-bricks';
}

const saree = {
  id: 'cmvfes7bv00003yky0c9rr4z7',
  title: 'DRS TRADERS PINK KUBERA PATTU SAREE',
  subcategory: 'Saree',
  tags: ['silk', 'wedding']
};

const coco = {
  id: 'cmvfgbip70000hx71noiowru4',
  title: 'DRS Cocopeat 5KG',
  subcategory: 'Cocopeat Bricks',
  tags: ['5kg', 'cocopeat']
};

console.log('Saree canonical:', getCanonicalClothesSubcategory(saree));
console.log('Match pant?', getCanonicalClothesSubcategory(saree) === 'pant');
console.log('Match saree?', getCanonicalClothesSubcategory(saree) === 'saree');
console.log('Coco canonical:', getCanonicalCoconutSubcategory(coco));
console.log('Match cocopeat-powder?', getCanonicalCoconutSubcategory(coco) === 'cocopeat-powder');
console.log('Match cocopeat-bricks?', getCanonicalCoconutSubcategory(coco) === 'cocopeat-bricks');
