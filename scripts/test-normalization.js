function normalizeCoconutSubcategory(raw) {
  const val = Array.isArray(raw) ? raw[0] : raw
  const s = (val || '').toLowerCase().trim().replace(/_/g, '-').replace(/\s+/g, '-')
  if (!s) return ''

  // 1. Powder check FIRST so that 'cocopeat-powder' is never hijacked by 'cocopeat'
  if (['cocopeat-powder', 'powder', 'loose-cocopeat', 'growing-medium'].some(k => s === k || s.includes('powder'))) {
    return 'cocopeat-powder'
  }

  // 2. Oil check
  if (['coconut-oil', 'oil', 'cold-pressed', 'virgin-coconut-oil'].some(k => s === k || s.includes('oil'))) {
    return 'coconut-oil'
  }

  // 3. Scrubber check
  if (['coconut-scrubber', 'scrubber', 'scrubbers', 'scrub', 'coir', 'brush'].some(k => s === k || s.includes('scrub') || s.includes('coir'))) {
    return 'coconut-scrubber'
  }

  // 4. Bricks check (5kg, 10kg, 20kg, bulk, brick, block, cocopeat)
  if (
    ['cocopeat-bricks', 'cocopeat-brick', 'brick', 'bricks', 'block', 'blocks', '5kg', '10kg', '20kg', 'bulk', 'cocopeat', 'cocopeat-block'].some(
      (k) => s === k || s.includes(k)
    )
  ) {
    return 'cocopeat-bricks'
  }

  // 5. Raw Coconut check
  if (['coconut', 'raw-coconut', 'fresh-coconut', 'coconuts', 'pooja-coconut'].some((k) => s === k || s.includes('coconut'))) {
    return 'coconut'
  }

  return s
}

const inputs = [
  'cocopeat-bricks',
  'Cocopeat Bricks',
  'cocopeat-powder',
  'Cocopeat Powder',
  'powder',
  'coconut',
  'Coconut',
  'raw coconut',
  'coconut-oil',
  'Coconut Oil',
  'oil',
  'coconut-scrubber',
  'Coconut Scrubber',
  'scrubber',
  '5kg',
  '10kg',
  '20kg',
  'bulk',
  'cocopeat'
];

for (const input of inputs) {
  console.log(`${input.padEnd(20)} => ${normalizeCoconutSubcategory(input)}`);
}
