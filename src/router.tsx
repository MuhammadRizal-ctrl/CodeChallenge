import { createBrowserRouter, redirect, type LoaderFunctionArgs } from "react-router-dom";
import type { CatalogData } from "./types/catalog";
import { normalizeFiltersFromSearchParams } from "./lib/urlFilters";
import { CatalogPage } from "./routes/CatalogPage";

const CATALOG_PATH = "/";

function simulateFetchDelay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export async function catalogLoader({ request }: LoaderFunctionArgs) {
  await simulateFetchDelay(200);
  const catalog = (await import("./data/catalog.json")).default as CatalogData;

  const url = new URL(request.url);

  const normalized = normalizeFiltersFromSearchParams(catalog, url.searchParams);

  const next = new URLSearchParams();
  if (normalized.category) next.set("category", normalized.category);
  if (normalized.subcategory) next.set("subcategory", normalized.subcategory);
  if (normalized.brand) next.set("brand", normalized.brand);

  const currentKey = url.searchParams.toString();
  const nextKey = next.toString();
  if (currentKey !== nextKey) {
    const target = nextKey ? `${CATALOG_PATH}?${nextKey}` : CATALOG_PATH;
    return redirect(target);
  }

  return { catalog };
}

export const router = createBrowserRouter([
  {
    path: CATALOG_PATH,
    element: <CatalogPage />,
    loader: catalogLoader,
  },
]);
