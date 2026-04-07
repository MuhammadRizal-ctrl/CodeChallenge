# Product catalog — cascading filters

A product catalog with dependent dropdown filters (category → sub-category → brand). Filter state is stored in **URL search parameters** (survives refresh), catalog data is loaded through a **React Router `loader`**, and the UI is styled with **Tailwind CSS** (dark theme).

## Getting started

```bash
npm install
npm run dev
```

Open the URL printed in the terminal (typically `http://localhost:5173`).

```bash
npm run build    # production bundle
npm run preview  # serve the production build locally
```

---

## Documentation

This section is a **step-by-step** walkthrough of how the application works, from first load to reset.

### Step 1 — Application bootstrap

1. `src/main.tsx` renders `<RouterProvider>` with the router from `src/router.tsx`.
2. The router is created with `createBrowserRouter` (React Router **Data API**).
3. Visiting `/` triggers the route **`loader`** before the page renders.

### Step 2 — Loading data (simulated fetch)

1. `catalogLoader` in `src/router.tsx` waits briefly (`~200ms`) to simulate network latency.
2. It dynamically imports `src/data/catalog.json` and returns `{ catalog }` to the route.
3. `CatalogPage` reads that payload with `useLoaderData()`.

### Step 3 — Syncing filters with the URL

1. `CatalogPage` uses `useSearchParams()` to read `category`, `subcategory`, and `brand` from the query string.
2. When the user changes a `<select>`, the handler updates `URLSearchParams`:
   - Changing **Main Category** clears `subcategory` and `brand`.
   - Changing **Sub-Category** clears `brand`.
3. Because state lives in the URL, a full page refresh restores the same filters.

### Step 4 — Normalizing invalid combinations

1. `normalizeFiltersFromSearchParams` in `src/lib/urlFilters.ts` validates the cascade (e.g. sub-category must belong to the selected category; brand must belong to the selected sub-category).
2. If the URL is inconsistent (bookmark typo, manual edit), the **loader** compares the current query string with the normalized one and issues a **`redirect`** to the corrected URL. The UI never shows impossible combinations.

### Step 5 — Cascading dropdown behavior

1. **Main Category** is always enabled and lists all categories from JSON.
2. **Sub-Category** is **disabled** with an empty option until a category is selected; then it lists `subCategories` for that `categoryId`.
3. **Brand** is **disabled** with an empty option until a sub-category is selected; then it lists `brands` for that `subCategoryId`.

### Step 6 — Breadcrumb and product list

1. The breadcrumb reads the same normalized filters and shows **Home** plus any selected category / sub-category / brand. The nav uses `class="product-breadcrumb"` and `aria-label="breadcrumb"` as required.
2. Products are filtered in `filterProducts` (`src/lib/catalogUtils.ts`): narrowing by category, then sub-category, then brand, using relationships in the JSON (product → brand → sub-category → category).
3. The grid is wrapped in a semantic **`<section>`** with an accessible label for the product list.

### Step 7 — Reset

1. **Reset Filter** calls `setSearchParams({}, { replace: true })`, clearing the query string.
2. The UI returns to the initial pattern: all products visible, only Main Category populated; Sub-Category and Brand empty and disabled.

---

## Problem-solving approach

### Why URL search parameters?

- **Single source of truth** — No duplicate state between React and the address bar; refresh and shareable links work without extra persistence code.
- **No external stores** — Satisfies the constraint of avoiding Redux, Zustand, etc., while still keeping behavior predictable.

### Why a route `loader`?

- **Data API alignment** — The brief asks for loaders; colocating load logic with the route keeps fetching (simulated) out of the component tree.
- **Revalidation** — When the URL changes, the loader runs again so normalization/redirect stays centralized.

### Why small pure helpers?

- **`urlFilters.ts`** — Only URL/catalog validation; easy to test and reason about.
- **`catalogUtils.ts`** — Filtering and lookups are plain functions over the JSON shape, avoiding large components and repeated logic.

### Efficiency and trade-offs

- Lookups use **linear scans** over small arrays (categories, subcategories, brands, products). For this dataset, that is simpler and faster than premature indexing.
- **Dynamic import** of JSON allows code-splitting the catalog chunk; the artificial delay is isolated in the loader for a clear “fetch” simulation.

### Constraints honored

- React Router Data API (`createBrowserRouter`, `loader`).
- Tailwind CSS only for styling.
- No Redux, Zustand, React Hook Form, or similar — only React hooks plus React Router.

---

## Project structure

| Path | Role |
|------|------|
| `src/router.tsx` | `createBrowserRouter`, `catalogLoader`, URL normalization redirect |
| `src/routes/CatalogPage.tsx` | Filters, breadcrumb, product grid, reset button |
| `src/lib/urlFilters.ts` | Normalize search params against catalog relationships |
| `src/lib/catalogUtils.ts` | Filter products; sub-category / brand lookups |
| `src/data/catalog.json` | Dummy catalog data |
| `src/main.tsx` | App entry, `RouterProvider` |

---

## Visual documentation (screenshots)

Screenshots below are stored in `docs/screenshots/` and show the cascading filters and product list in the running application.

### Initial state — only Main Category populated; Sub-Category and Brand empty and disabled

![Initial state — Main Category only](docs/screenshots/01-initial.png)

### After selecting a category — Sub-Category enabled and populated

![Category selected — Sub-Category enabled](docs/screenshots/02-subcategory-enabled.png)

### After selecting sub-category — Brand enabled; filtered product list

![Sub-category and brand — filtered products](docs/screenshots/03-cascade-and-products.png)

### URL reflects filters (refresh preserves state)

![URL search parameters with active filters](docs/screenshots/04-url-params.png)
