import type { CatalogData } from "../types/catalog";

export type FilterParams = {
  category: string;
  subcategory: string;
  brand: string;
};

export function normalizeFiltersFromSearchParams(
  data: CatalogData,
  params: URLSearchParams
): FilterParams {
  let category = params.get("category") ?? "";
  let subcategory = params.get("subcategory") ?? "";
  let brand = params.get("brand") ?? "";

  if (!category || !data.categories.some((c) => c.id === category)) {
    return { category: "", subcategory: "", brand: "" };
  }

  const sub = data.subCategories.find((s) => s.id === subcategory);
  if (!subcategory || !sub || sub.categoryId !== category) {
    return { category, subcategory: "", brand: "" };
  }

  const br = data.brands.find((b) => b.id === brand);
  if (!brand || !br || br.subCategoryId !== subcategory) {
    return { category, subcategory, brand: "" };
  }

  return { category, subcategory, brand };
}
