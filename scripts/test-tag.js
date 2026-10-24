const product = {
  subcategory: 'Saree',
  title: 'DRS TRADERS PINK KUBERA PATTU SAREE',
  tags: ['silk']
};

try {
  const tags = (product.tags || '').toLowerCase();
  console.log('tags:', tags);
} catch (e) {
  console.log('Error caught:', e.message);
}
