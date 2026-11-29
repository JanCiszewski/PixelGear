export function normalizeProduct(product, variants = []) {
    return {
      ...product,
  
      _id: product._id ?? product.id,
  
      name: product.name ?? 'Produkt bez nazwy',
  
      description: product.description ?? '',
  
      category: product.category ?? 'other',
  
      variants: Array.isArray(variants)
        ? variants
        : [],
    };
  }