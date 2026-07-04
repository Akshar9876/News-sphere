# NewsSphere India

A premium, real-time news dashboard for Indian and global news — built with React 19, TypeScript, Tailwind CSS v4, TanStack Query, and Framer Motion.

![provider-agnostic](https://img.shields.io/badge/providers-NewsAPI%20%7C%20GNews%20%7C%20NewsData.io%20%7C%20Mediastack-e0a339)

---

## Features

- **12 curated categories** — Indian Politics, Government Schemes, Geopolitics, Sports, Technology, Business, Science, Entertainment, Health, Education, Space, and Miscellaneous — each with a hand-picked keyword list for high-relevance search queries.
- **Home page** with a large hero story, a "The Wire" scrolling breaking-news ticker, a ranked trending list, a latest-news grid, editor's picks, most-read, and popular topic cards.
- **Category pages** with infinite scroll (+ a manual "Load more" fallback), sorting, date/region filtering, in-category search, and one-click refresh.
- **Article preview modal** with full summary, source, author, publish date, reading time, and Read Original / Share / Bookmark / Copy Link actions.
- **Global search** (`Ctrl/Cmd + K`) with live, debounced results across every fetched category.
- **Bookmarks** stored in `localStorage`, with their own searchable page that survives refresh.
- **Light / Dark / System theme**, persisted and applied without flash-of-wrong-theme.
- **Settings page** — provider, refresh interval, default category, default theme, image quality, animation toggle, and compact mode.
- **Pluggable provider architecture** — `services/newsService.ts` is the *only* place that talks to a news API. Switching providers is a one-line `.env` change.
- **Resilient by design** — invalid keys, rate limits, timeouts, and network failures surface clear, specific error states with a retry button instead of a blank screen or a raw stack trace. Transient failures get one automatic retry with backoff; rate limits and bad keys fail fast rather than hammering the provider.
- **Performance** — route-based code splitting, lazy-loaded images, memoized cards, animated skeleton loaders, and a 15-minute TanStack Query cache with background revalidation.
- **Accessible** — semantic HTML, ARIA labels, visible focus states, keyboard navigation, and `prefers-reduced-motion` support.

---

## Tech Stack

React 19 · Vite · TypeScript (strict) · Tailwind CSS v4 · React Router · TanStack Query · Axios · Framer Motion · Lucide React · Sonner · ESLint · Prettier

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

This project ships with `.env` already configured for **GNews**. If you're setting it up fresh, copy the template first:

```bash
cp .env.example .env
```

A live provider is required — there is no offline/mock mode. Pick one provider, get a free API key, and set it in `.env`:

| Provider | Get a key | Env var |
|---|---|---|
| NewsAPI.org | https://newsapi.org/register | `VITE_NEWSAPI_KEY` |
| GNews.io | https://gnews.io/register | `VITE_GNEWS_KEY` |
| NewsData.io | https://newsdata.io/register | `VITE_NEWSDATA_KEY` |
| Mediastack | https://mediastack.com/signup | `VITE_MEDIASTACK_KEY` |

Then set:

```
VITE_NEWS_PROVIDER=newsapi   # or gnews | newsdata | mediastack
```

That's the **only** change needed — no component or service code changes required. If a live provider fails (bad key, rate limit, timeout, network error), the affected page shows a clear error state with the specific reason and a "Try again" button — the app never silently substitutes fake data.

### 3. Run the dev server

```bash
npm run dev
```

Open the printed local URL (defaults to `http://localhost:5173`).

### 4. Build for production

```bash
npm run build
npm run preview   # preview the production build locally
```

### 5. Deploy

The build output in `dist/` is static and can be deployed to any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages, S3 + CloudFront, etc.). Remember to set the same environment variables in your hosting provider's dashboard — Vite only reads `VITE_*` variables at build time.

---

## Folder Structure

```
src/
  components/
    common/       # ErrorBoundary, EmptyState/ErrorState
    layout/        # Header, Sidebar, BottomNav, Footer, Ticker
    news/           # NewsCard, ArticleModal, FilterBar, HeroStory, etc.
    search/         # Global search modal
    ui/             # Button, Badge, Skeleton, Modal — shadcn-style primitives
  config/           # env.ts, providers.ts — provider & environment config
  constants/        # categories.ts (+ keywords), sources.ts (trusted sources)
  contexts/         # ThemeContext, SettingsContext, BookmarksContext
  hooks/            # useNews (TanStack Query), useDebounce, useClock, ...
  layouts/          # AppShell — composes header/sidebar/outlet/modals
  lib/               # cn() class helper, axios instance + error mapping
  pages/            # HomePage, CategoryPage, BookmarksPage, SettingsPage
  routes/           # React Router configuration with lazy-loaded routes
  services/         # newsService.ts — the only file that calls a news API
  types/            # news.ts — NewsArticle, Category, Bookmark, Settings, ...
  utils/            # format.ts — dates, reading time, slugify, truncate
```

---

## Customization

- **Add a category** — add an entry to `CATEGORIES` in `src/constants/categories.ts` with an `id`, `label`, Lucide `icon` name, `emoji`, `description`, and `keywords`. It will automatically appear in the sidebar, bottom nav, home page, and get its own category route.
- **Add a trusted source** — add it to `src/constants/sources.ts`; normalized articles from that source will be marked `trusted: true`.
- **Add a provider** — implement a `fetch<Provider>` adapter in `src/services/newsService.ts` following the existing pattern (call the API, map the raw response through `normalizeGeneric` or a custom mapper), register it in the `ADAPTERS` map, and add its base URL to `src/config/providers.ts`.
- **Theme tokens** — all colors, fonts, and the light/dark palette live in `src/index.css` under `@theme` and `:root` / `html.dark`. Change the values there to re-skin the entire app.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| "Couldn't load stories" error screen | Wrong, missing, or expired API key | Double-check the key in `.env`, restart `npm run dev` (Vite only reads env vars on start) |
| "Invalid or missing API key" message | 401/403 from provider | Regenerate your key or confirm it's active on the provider's dashboard |
| "Rate limit reached" message | Free-tier request cap hit | Wait for the provider's reset window, or raise the refresh interval in Settings |
| Images not loading | Ad blocker or slow connection | Cards fall back to a category emoji automatically when `imageUrl` is missing |
| Styles look unstyled | Dependencies not installed | Run `npm install` again and confirm no network/registry errors |

---

## Future Improvements

RSS feed support · AI-generated summaries (OpenAI/Claude integration) · voice search · Hindi language mode · offline-first PWA · push notifications · sentiment analysis · topic clustering · timeline view · dedicated election dashboard · stock market dashboard · government scheme tracker · live cricket scores · AI chat assistant · user accounts with cloud sync · reading history · personal analytics dashboard.

---

## License

This project is provided as-is for demonstration and educational purposes.

Made with ❤️ for the Indian news reader.
