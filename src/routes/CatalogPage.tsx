import { useLoaderData, useSearchParams } from "react-router-dom";
import type { CatalogData } from "../types/catalog";
import {
  brandsForSubCategory,
  filterProducts,
  formatPriceIdr,
  subCategoriesForCategory,
} from "../lib/catalogUtils";
import { normalizeFiltersFromSearchParams } from "../lib/urlFilters";

export function CatalogPage() {
  const { catalog } = useLoaderData() as { catalog: CatalogData };
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = normalizeFiltersFromSearchParams(catalog, searchParams);

  const subOptions = filters.category
    ? subCategoriesForCategory(catalog, filters.category)
    : [];
  const brandOptions = filters.subcategory
    ? brandsForSubCategory(catalog, filters.subcategory)
    : [];

  const products = filterProducts(catalog, filters);

  const categoryMeta = filters.category
    ? catalog.categories.find((c) => c.id === filters.category)
    : undefined;
  const subMeta = filters.subcategory
    ? catalog.subCategories.find((s) => s.id === filters.subcategory)
    : undefined;
  const brandMeta = filters.brand ? catalog.brands.find((b) => b.id === filters.brand) : undefined;

  function setCategory(value: string) {
    setSearchParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        p.delete("subcategory");
        p.delete("brand");
        if (value) p.set("category", value);
        else p.delete("category");
        return p;
      },
      { replace: true }
    );
  }

  function setSubcategory(value: string) {
    setSearchParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        p.delete("brand");
        if (value) p.set("subcategory", value);
        else p.delete("subcategory");
        return p;
      },
      { replace: true }
    );
  }

  function setBrand(value: string) {
    setSearchParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        if (value) p.set("brand", value);
        else p.delete("brand");
        return p;
      },
      { replace: true }
    );
  }

  function resetFilters() {
    setSearchParams({}, { replace: true });
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
          Product catalog
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Pilih kategori, sub-kategori, dan merek. Filter tersimpan di URL sehingga tetap ada setelah
          refresh.
        </p>
      </header>

      <div className="mb-6 flex flex-col gap-4 rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 shadow-lg shadow-black/40 backdrop-blur-sm sm:flex-row sm:flex-wrap sm:items-end">
        <label className="flex min-w-[12rem] flex-1 flex-col gap-1 text-sm font-medium text-zinc-300">
          Main Category
          <select
            name="category"
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 shadow-inner focus:border-emerald-500/80 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
            value={filters.category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">— Pilih —</option>
            {catalog.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-w-[12rem] flex-1 flex-col gap-1 text-sm font-medium text-zinc-300">
          Sub-Category
          <select
            name="subcategory"
            disabled={!filters.category}
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 shadow-inner focus:border-emerald-500/80 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 disabled:cursor-not-allowed disabled:border-zinc-800 disabled:bg-zinc-900/50 disabled:text-zinc-600"
            value={filters.subcategory}
            onChange={(e) => setSubcategory(e.target.value)}
          >
            {!filters.category ? (
              <option value="" />
            ) : (
              <>
                <option value="">— Pilih —</option>
                {subOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </>
            )}
          </select>
        </label>

        <label className="flex min-w-[12rem] flex-1 flex-col gap-1 text-sm font-medium text-zinc-300">
          Brand
          <select
            name="brand"
            disabled={!filters.subcategory}
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 shadow-inner focus:border-emerald-500/80 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 disabled:cursor-not-allowed disabled:border-zinc-800 disabled:bg-zinc-900/50 disabled:text-zinc-600"
            value={filters.brand}
            onChange={(e) => setBrand(e.target.value)}
          >
            {!filters.subcategory ? (
              <option value="" />
            ) : (
              <>
                <option value="">— Pilih —</option>
                {brandOptions.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </>
            )}
          </select>
        </label>

        <div className="flex sm:pb-0.5">
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-lg border border-zinc-600 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-100 shadow-sm transition hover:border-zinc-500 hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/35"
          >
            Reset Filter
          </button>
        </div>
      </div>

      <nav
        className="product-breadcrumb mb-6 text-sm text-zinc-500"
        aria-label="breadcrumb"
      >
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <span className="font-medium text-zinc-100">Home</span>
          </li>
          {categoryMeta && (
            <>
              <li aria-hidden="true" className="text-zinc-600">
                /
              </li>
              <li>
                <span className="font-medium text-zinc-100">{categoryMeta.name}</span>
              </li>
            </>
          )}
          {subMeta && (
            <>
              <li aria-hidden="true" className="text-zinc-600">
                /
              </li>
              <li>
                <span className="font-medium text-zinc-100">{subMeta.name}</span>
              </li>
            </>
          )}
          {brandMeta && (
            <>
              <li aria-hidden="true" className="text-zinc-600">
                /
              </li>
              <li>
                <span className="font-medium text-zinc-100">{brandMeta.name}</span>
              </li>
            </>
          )}
        </ol>
      </nav>

      <section
        aria-label="Product list"
        className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 shadow-lg shadow-black/40 backdrop-blur-sm sm:p-6"
      >
        <h2 className="sr-only">Products</h2>
        {products.length === 0 ? (
          <p className="text-center text-zinc-500">Tidak ada produk untuk filter ini.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <li
                key={p.id}
                className="flex flex-col rounded-lg border border-zinc-800 bg-zinc-950/80 p-4 transition hover:border-zinc-700"
              >
                <span className="font-medium text-zinc-50">{p.name}</span>
                <span className="mt-2 text-sm text-emerald-400">{formatPriceIdr(p.price)}</span>
                <span className="mt-1 text-xs text-zinc-500">{p.id}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
