# Project Changes Documentation (`green20` branch)

**Repository:** `green-flyers-manikandan-live`  
**Branch:** `green20`  
**Last Updated:** 2026-12-24  

> **Note on verification:** Because `powershell` was not available in `%PATH%` in this session, `git diff` / `git status` could not be executed directly. This document is compiled from `.git/logs/HEAD` (commit history) and direct inspection of the key modified files in the workspace.

---

## 1. Commit History Summary (`main` → `green20`)

| # | Commit | Commit Message | Summary |
|---|--------|----------------|---------|
| 1 | `5b920b95` | `clone: from ...green-flyers-manikandan-live.git` | Initial clone (`main`), then branched to `green20`. |
| 2 | `ea8fd9ea` | `new update for catcagry sort and chaneg blog cataogry` | Added blog category sorting and blog category management updates. |
| 3 | `4842cd81` | `to add this requre meta detials` | Added required SEO meta details (`meta_title`, `meta_description`, `meta_keywords`) for blog posts. |
| 4 | `3f543379` | `change 19 into 20` | Updated version/reference from 19 to 20. |
| 5 | `dc47b875` | `done` | Milestone checkpoint (also referenced as `green20-old`). |
| 6 | `519cd18a` | `done` | Additional updates on `green20`. |
| 7 | `11016d59` | `done` | Additional updates on `green20`. |
| 8 | `d610da94` | `new update green 20 , normal api remove like axios and fetch use redux and rtk qurry wthi cash` | Removed direct `axios`/`fetch` API calls and migrated API layer to **Redux Toolkit & RTK Query** with caching. |
| 9 | `e206d4b5` | `neww upadat all icon accssept` | Updated `DynamicIcon` to support all icon sets (Iconify + legacy `react-icons` PascalCase names). |

---

## 2. Key Technical Changes (Verified from Source Files)

### A. Migration to Redux Toolkit & RTK Query with Caching
- **`axios` removed** from [package.json](file:///c:/Users/USER/Desktop/Partheepan/green-flyers-manikandan-live/package.json); `@reduxjs/toolkit` (`^2.11.0`) and `react-redux` (`^9.2.0`) power the centralized API and state layer.
- **Central API instance:** [src/Redux/baseApi.js](file:///c:/Users/USER/Desktop/Partheepan/green-flyers-manikandan-live/src/Redux/baseApi.js)
  - Uses `fetchBaseQuery` configured for Laravel Sanctum cookie authentication (`credentials: "include"`, `X-Requested-With: XMLHttpRequest`, `X-XSRF-TOKEN` from cookie).
  - Never forces `Content-Type: multipart/form-data` so browser sets the `FormData` boundary automatically.
  - Wrapper interceptor handles:
    - `401` session expiration by dispatching `logout()`.
    - `FETCH_ERROR` network failures by dispatching the `network-error` window event.
  - Conservative caching defaults:
    - `keepUnusedDataFor: 300` (5 minutes default).
    - `refetchOnMountOrArgChange: false`, `refetchOnFocus: false`, `refetchOnReconnect: false`.
  - Centralized `tagTypes` covering blogs, categories, header/CTA configs, landing/CMS sections, users, notifications, itineraries, offsets, vendors, charts, email templates, SMTP, signup settings, and API logs.
- **Store configuration:** [src/app/store.js](file:///c:/Users/USER/Desktop/Partheepan/green-flyers-manikandan-live/src/app/store.js) (re-exported by [src/Redux/store.js](file:///c:/Users/USER/Desktop/Partheepan/green-flyers-manikandan-live/src/Redux/store.js))
  - Registers `userData` reducer and `[baseApi.reducerPath]` reducer + `baseApi.middleware`.
  - Configures `serializableCheck` ignored actions/paths to support `Blob`/`File` payloads in certificate download/upload hooks.
- **Barrel export:** [src/Redux/index.js](file:///c:/Users/USER/Desktop/Partheepan/green-flyers-manikandan-live/src/Redux/index.js) exports `baseApi`, `store`, `authApi`, `blogApi`, `homeApi`, `userApi`, `adminApi`, and `services`.

### B. Blog Management, Category Sorting, SEO Meta & 1-Hour Caching
- File: [src/Redux/blogApi.js](file:///c:/Users/USER/Desktop/Partheepan/green-flyers-manikandan-live/src/Redux/blogApi.js)
- **Caching:** `BLOG_CACHE_SECONDS = 3600` (1 hour) for blogs, paginated blogs, categories, header config, and blog CTA config.
- **Header & CTA configs:**
  - `getGreenSkiesHeader` / `saveGreenSkiesHeader` with optimistic cache updates and `localStorage` fallback.
  - `getBlogCtaConfig` / `saveBlogCtaConfig` with optimistic cache updates and `localStorage` fallback.
- **Categories:**
  - `getCategories` normalizes `id`, `name`, `sort_order`, `isActive`, and `show_sidebar`.
  - `toggleCategorySidebar` & `toggleCategoryStatus` with optimistic updates and rollback on error.
  - `saveCategories` (invalidates `BlogCategories`) and `deleteCategory` (optimistic removal with rollback).
- **Blogs:**
  - `getBlogs` & `getPaginatedBlogs` (supports `page`, `limit`, `search`, `category`, `category_id` with `DEFAULT_BLOG_PAGE_LIMIT` from `VITE_BLOG_PAGE_LIMIT`).
  - `buildBlogFormData` includes `meta_title`, `meta_description`, `meta_keywords`, `slug`, `sort_order`/`order`, `isActive`/`status`, and image file or URL.
  - `reorderBlogs` updates `sort_order` optimistically (supports optional `category_id`).
  - `toggleBlogStatus` (tries `PATCH` via `_method`, falls back to `PUT` via `_method`) with optimistic update.
  - `saveBlog` (create/update via `FormData`, invalidates `Blogs`) and `deleteBlog` (optimistic removal with rollback).
  - `getBlogImageUrl` normalizes relative paths, slashes, and storage base URLs (`VITE_IMAGE_API_URL`, `VITE_DOMAIN_URL`).

### C. Universal Icon Support (`DynamicIcon`)
- File: [src/components/DynamicIcon.jsx](file:///c:/Users/USER/Desktop/Partheepan/green-flyers-manikandan-live/src/components/DynamicIcon.jsx)
- **Static inline SVGs** for landing-page icons (`GoGoal`, `FiTrendingUp`, `FaHandshake`, `LuMilestone`, `FaLeaf`, `FaShieldAlt`) for instant paint with zero network requests.
- **Zero-bundle Iconify SVG resolution** (`resolveIconifyUrls` / `resolveIconifyUrl`):
  - Supports direct Iconify format (`prefix:icon`, e.g., `mdi:leaf`, `fa:leaf`, `lucide:plane`).
  - Supports legacy `react-icons` PascalCase names across 30+ prefixes (`Fa6`, `Vsc`, `Tfi`, `Io5`, `Fa`, `Md`, `Io`, `Gi`, `Ai`, `Bi`, `Bs`, `Fi`, `Ri`, `Tb`, `Gr`, `Si`, `Pi`, `Lu`, `Im`, `Go`, `Sl`, `Cg`, `Ci`, `Di`, `Fc`, `Hi2`, `Hi`, `Lia`, `Rx`, `Ti`, `Wi`).
  - Handles naming conventions for `FaReg*`, `MdOutline*`, Ant Design (`Fill`/`Outline`/`Twotone`), and BoxIcons (`Solid`/`Logo`).
- **In-memory deduplicated caching:** `svgCache` and `pendingCache` ensure each icon SVG is fetched at most once per session.
- **Color inheritance:** Normalizes SVG `width`/`height` to `100%` and renders inline so `currentColor` works reliably.

### D. Itinerary Form Integration
- File: [src/dashboard/user-dashboard/ItineraryForm.jsx](file:///c:/Users/USER/Desktop/Partheepan/green-flyers-manikandan-live/src/dashboard/user-dashboard/ItineraryForm.jsx)
- Uses centralized exports from `../../Redux` (`addItinerary`, `updateItinerary`, `getTreeOffsets`, `verifyEmission`, `storeEmission`, `getFlightEmission`).
- Lazily loads `../../data/airports.json` inside `fetchAirports()` instead of bundling it eagerly.
- Sets platform base year `MIN_YEAR = 2026` with selectable future dates up to +3 months.

---

## 3. Environment Variables Referenced in Inspected Files
- `VITE_API_URL` (in `baseApi.js`)
- `VITE_BLOG_PAGE_LIMIT` (in `blogApi.js`)
- `VITE_IMAGE_API_URL` (in `blogApi.js`)
- `VITE_DOMAIN_URL` (in `blogApi.js`)

