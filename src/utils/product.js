// Small helpers about a product object (no data access here)

export const totalStock = (product) => Object.values(product.stock).reduce((sum, count) => sum + count, 0);

export const isSizeInStock = (product, size) => (product.stock[size] ?? 0) > 0;

export const isSoldOut = (product) => totalStock(product) === 0;
