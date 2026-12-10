export const categoryId = product => product.category?._id || product.category;
export const money = value => `Rs. ${Number(value || 0).toLocaleString('en-PK')}`;
export const newestFirst = (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
export const featuredFirst = (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) || newestFirst(a, b);
export function collectionsFromCatalog(products, categories) {
  return categories.map(category => {
    const items = products.filter(product => categoryId(product) === category._id).sort(featuredFirst);
    return { ...category, count: items.length, photo: category.image || items.find(item => item.images?.[0])?.images[0], fallbackPhoto: items.find(item => item.images?.[0])?.images[0], featured: items.filter(item => item.isFeatured).length };
  }).sort((a, b) => b.featured - a.featured || b.count - a.count || a.name.localeCompare(b.name));
}
