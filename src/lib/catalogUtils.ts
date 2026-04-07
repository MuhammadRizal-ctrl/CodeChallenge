import type { Brand, CatalogData, Product, SubCategory } from "../types/catalog";

export function filterProducts(
  data: CatalogData,
  filters: { category: string; subcategory: string; brand: string }
): Product[] {
  const { category, subcategory, brand } = filters;

  const brandById = new Map(data.brands.map((b) => [b.id, b]));
  const subById = new Map(data.subCategories.map((s) => [s.id, s]));

  return data.products.filter((p) => {
    const b = brandById.get(p.brandId);
    if (!b) return false;
    const s = subById.get(b.subCategoryId);
    if (!s) return false;

    if (brand && p.brandId !== brand) return false;
    if (subcategory && b.subCategoryId !== subcategory) return false;
    if (category && s.categoryId !== category) return false;

    return true;
  });
}

export function subCategoriesForCategory(
  data: CatalogData,
  categoryId: string
): SubCategory[] {
  return data.subCategories.filter((s) => s.categoryId === categoryId);
}

export function brandsForSubCategory(data: CatalogData, subCategoryId: string): Brand[] {
  return data.brands.filter((b) => b.subCategoryId === subCategoryId);
}

export function formatPriceIdr(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}
