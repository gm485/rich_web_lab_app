export type BrandCount = { brand: string; count: number };

export function aggregateBrandStock(products: Array<{ brand?: string | null }>): BrandCount[] {
  const quantities = new Map<string, number>([
    ["Acer", 0],
    ["Dell", 0],
    ["Lenovo", 0],
  ]);

  for (const product of products) {
    const brand = String(product.brand || "Unknown").trim() || "Unknown";
    quantities.set(brand, (quantities.get(brand) ?? 0) + 1);
  }

  return [...quantities.entries()]
    .map(([brand, count]) => ({ brand, count }))
    .sort((a, b) => a.brand.localeCompare(b.brand));
}
