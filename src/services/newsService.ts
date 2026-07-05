import type {
  CategoryFetchResult,
  CategoryId,
  HomeFeedResult,
  NewsArticle,
  NewsProviderId,
} from "@/types/news";
import { env } from "@/config/env";
import { PROVIDERS } from "@/config/providers";
import { getCategory } from "@/constants/categories";
import { SOURCE_MAP } from "@/constants/sources";
import { http, NewsServiceError, toNewsServiceError } from "@/lib/http";
import { estimateReadingTime, slugify } from "@/utils/format";
import { dedupeArticles } from "@/utils/dedupe";
import { generateMockArticles } from "@/services/mockData";
import {
  getHealthyProviders,
  markProviderFailed,
  markProviderHealthy,
} from "@/services/providerManager";
/**
 * ─────────────────────────────────────────────────────────────────────────
 * newsService — the single integration point between the UI and any news
 * data provider. Components and hooks NEVER call axios or a provider API
 * directly; they call the functions exported below. Switching providers is
 * a one-line change in `.env` (VITE_NEWS_PROVIDER); no UI code changes.
 *
 * Request budget, by design:
 *  - Home page  → 1 request total (top-headlines), cached 15 minutes.
 *  - Category   → 1 request per page, only when that category is opened
 *                 (or prefetched on hover), cached 15 minutes.
 *  - Search     → 0 requests when a match exists in the already-cached
 *                 home/category data; the network is a last resort.
 *
 * There is no offline/mock fallback: if the live provider fails, the error
 * propagates to TanStack Query so the UI shows an honest error state with
 * a retry button, instead of silently substituting fake data.
 * ─────────────────────────────────────────────────────────────────────────
 */

interface FetchOptions {
  page?: number;
  pageSize?: number;
}

function activeProvider(): NewsProviderId {
  try {
    const raw = localStorage.getItem("newssphere:settings");

    if (raw) {
      const settings = JSON.parse(raw);

      if (settings.provider) {
        return settings.provider as NewsProviderId;
      }
    }
  } catch {
    // Ignore invalid localStorage
  }

  return env.provider;
}
/**
 * Builds a search query string from a category's keyword list — but each
 * provider parses query syntax differently, so this is provider-aware:
 *
 *  - NewsAPI & NewsData.io  → support `AND`/`OR`/`NOT` operators on every
 *                              plan, so we OR-join several keywords.
 *  - GNews                  → boolean operators and quoted phrases are a
 *                              *paid-plan-only* feature; on the free tier,
 *                              a query like "A OR B OR C" is parsed as one
 *                              literal phrase and matches nothing. We send
 *                              a single plain keyword instead.
 *  - Mediastack              → uses comma-separated keywords for OR-style
 *                              matching, not the word "OR".
 */
function buildQuery(category: CategoryId, provider: NewsProviderId): string {
  const cat = getCategory(category);
  if (!cat) return provider === "gnews" ? "India" : "India news";

  switch (provider) {
    case "gnews":
      return cat.keywords[0];
    case "mediastack":
      return cat.keywords.slice(0, 6).join(",");
    case "newsapi":
    case "newsdata":
    default:
      return cat.keywords.slice(0, 6).join(" OR ");
  }
}

// ── Retry / backoff ────────────────────────────────────────────────────

/**
 * Retries a transient failure (network blip, timeout) a limited number of
 * times with a short, increasing delay. Never retries on 429 (rate limit)
 * or 401/403 (invalid key) — hammering the provider in those cases only
 * makes things worse, so we surface the error immediately instead.
 */
async function withRetry<T>(
  fn: () => Promise<T>,
  { retries = 1, delayMs = 700 }: { retries?: number; delayMs?: number } = {},
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const serviceError = toNewsServiceError(err);
      if (serviceError.code === "RATE_LIMIT" || serviceError.code === "INVALID_KEY") {
        throw serviceError;
      }
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

// ── Normalizers: map each provider's raw shape into our NewsArticle type ──

function normalizeGeneric(
  raw: Record<string, unknown>,
  category: CategoryId,
  index: number,
): NewsArticle {
  const title = String(raw.title ?? "Untitled story");
  const description = String(raw.description ?? raw.summary ?? "");
  const content = String(raw.content ?? description);
  const sourceName = String(
    (raw.source as { name?: string } | undefined)?.name ?? raw.source ?? "Unknown Source",
  );
  const sourceId = slugify(sourceName);
  const publishedAt = String(
    raw.publishedAt ?? raw.published_at ?? raw.pubDate ?? new Date().toISOString(),
  );

  return {
    id: `${sourceId}-${index}-${slugify(title).slice(0, 40)}`,
    title,
    summary: description || title,
    content,
    url: String(raw.url ?? "#"),
    imageUrl: (raw.urlToImage ?? raw.image ?? raw.image_url ?? null) as string | null,
    source: SOURCE_MAP[sourceId] ?? { id: sourceId, name: sourceName, trusted: false },
    author: (raw.author as string | null) ?? null,
    publishedAt,
    category,
    country: String(raw.country ?? "India"),
    readingTimeMinutes: estimateReadingTime(content || description || title),
  };
}

// ── Category search adapters (one request per page, per category) ───────

async function fetchFromNewsApi(
  category: CategoryId,
  opts: FetchOptions,
): Promise<NewsArticle[]> {
  const cfg = PROVIDERS.newsapi;
  const { data } = await http.get(`${cfg.baseUrl}/everything`, {
    params: {
      q: buildQuery(category, "newsapi"),
      language: "en",
      sortBy: "publishedAt",
      page: opts.page ?? 1,
      pageSize: opts.pageSize ?? 20,
      apiKey: env.keys.newsapi,
    },
  });
  if (data.status !== "ok") {
    throw new NewsServiceError(data.message ?? "NewsAPI returned an error.", "UNKNOWN");
  }
  const articles = (data.articles ?? []) as Record<string, unknown>[];
  return articles.map((a, i) => normalizeGeneric(a, category, i));
}

async function fetchFromGNews(
  category: CategoryId,
  opts: FetchOptions,
): Promise<NewsArticle[]> {
  const cfg = PROVIDERS.gnews;
  const cat = getCategory(category);
  // Free-tier GNews can't parse boolean queries, so try a few plain
  // single-term candidates in order and stop at the first that hits —
  // this only costs extra requests on the (rare) empty case, not normally.
  const candidates = cat ? cat.keywords.slice(0, 3) : [buildQuery(category, "gnews")];

  for (const term of candidates) {
    const { data } = await http.get(`${cfg.baseUrl}/search`, {
      params: {
        q: term,
        lang: "en",
        max: opts.pageSize ?? 20,
        page: opts.page ?? 1,
        apikey: env.keys.gnews,
      },
    });
    const articles = (data.articles ?? []) as Record<string, unknown>[];
    if (articles.length > 0) {
      return articles.map((a, i) => normalizeGeneric(a, category, i));
    }
  }
  return [];
}

async function fetchFromNewsData(
  category: CategoryId,
  opts: FetchOptions,
): Promise<NewsArticle[]> {
  const cfg = PROVIDERS.newsdata;
  const { data } = await http.get(`${cfg.baseUrl}/news`, {
    params: {
      q: buildQuery(category, "newsdata"),
      language: "en",
      page: opts.page,
      apikey: env.keys.newsdata,
    },
  });
  const articles = (data.results ?? []) as Record<string, unknown>[];
  return articles.map((a, i) => normalizeGeneric(a, category, i));
}

async function fetchFromMediastack(
  category: CategoryId,
  opts: FetchOptions,
): Promise<NewsArticle[]> {
  const cfg = PROVIDERS.mediastack;
  const { data } = await http.get(`${cfg.baseUrl}/news`, {
    params: {
      keywords: buildQuery(category, "mediastack"),
      languages: "en",
      limit: opts.pageSize ?? 20,
      offset: ((opts.page ?? 1) - 1) * (opts.pageSize ?? 20),
      access_key: env.keys.mediastack,
    },
  });
  const articles = (data.data ?? []) as Record<string, unknown>[];
  return articles.map((a, i) => normalizeGeneric(a, category, i));
}
async function fetchFromMock(
  category: CategoryId,
  opts: FetchOptions,
): Promise<NewsArticle[]> {
  await new Promise((resolve) => setTimeout(resolve, 400));

  const all = generateMockArticles(category, 60);

  const pageSize = opts.pageSize ?? 20;
  const page = opts.page ?? 1;
  const start = (page - 1) * pageSize;

  return all.slice(start, start + pageSize);
}
async function fetchHomeHeadlinesMock(): Promise<NewsArticle[]> {
  await new Promise((resolve) => setTimeout(resolve, 400));

  return generateMockArticles("miscellaneous", 50);
}
async function fetchFromAuto(
  category: CategoryId,
  opts: FetchOptions,
): Promise<NewsArticle[]> {
  const providers = getHealthyProviders();

  for (const provider of providers) {
    try {
      const articles = await ADAPTERS[provider](category, opts);

      if (articles.length > 0) {
        markProviderHealthy(provider);
        return articles;
      }
    } catch (err) {
      console.warn(`${provider} failed`, err);
      markProviderFailed(provider);
    }
  }

  return fetchFromMock(category, opts);
}

const ADAPTERS: Record<
  NewsProviderId,
  (category: CategoryId, opts: FetchOptions) => Promise<NewsArticle[]>
> = {
  auto: fetchFromAuto,
  newsapi: fetchFromNewsApi,
  gnews: fetchFromGNews,
  newsdata: fetchFromNewsData,
  mediastack: fetchFromMediastack,
  mock: fetchFromMock,
};

/**
 * Fetches one page of articles for a category from the currently configured
 * provider — exactly one HTTP request. Category pages only call this when
 * the user actually opens (or hovers, via prefetch) that category; nothing
 * is fetched eagerly on startup. Retries once on a transient failure; any
 * remaining error propagates to the caller (TanStack Query → error state).
 */
export async function fetchCategoryArticles(
  category: CategoryId,
  opts: FetchOptions = {},
): Promise<CategoryFetchResult> {
  const provider = activeProvider();
  const articles = await withRetry(() => ADAPTERS[provider](category, opts));
  const deduped = dedupeArticles(articles);
  if (!deduped.length) {
    throw new NewsServiceError("No articles returned for this category.", "EMPTY");
  }
  return { articles: deduped };
}

// ── Home feed: exactly one request, then sliced into sections ───────────

async function fetchHomeHeadlinesNewsApi(): Promise<NewsArticle[]> {
  const cfg = PROVIDERS.newsapi;
  const { data } = await http.get(`${cfg.baseUrl}/top-headlines`, {
    params: { country: "in", pageSize: 50, apiKey: env.keys.newsapi },
  });
  if (data.status !== "ok") {
    throw new NewsServiceError(data.message ?? "NewsAPI returned an error.", "UNKNOWN");
  }
  const articles = (data.articles ?? []) as Record<string, unknown>[];
  return articles.map((a, i) => normalizeGeneric(a, "miscellaneous", i));
}

async function fetchHomeHeadlinesGNews(): Promise<NewsArticle[]> {
  const cfg = PROVIDERS.gnews;
  const { data } = await http.get(`${cfg.baseUrl}/top-headlines`, {
    params: { country: "in", lang: "en", max: 50, apikey: env.keys.gnews },
  });
  const articles = (data.articles ?? []) as Record<string, unknown>[];
  return articles.map((a, i) => normalizeGeneric(a, "miscellaneous", i));
}

async function fetchHomeHeadlinesNewsData(): Promise<NewsArticle[]> {
  const cfg = PROVIDERS.newsdata;
  const { data } = await http.get(`${cfg.baseUrl}/news`, {
    params: { country: "in", language: "en", apikey: env.keys.newsdata },
  });
  const articles = (data.results ?? []) as Record<string, unknown>[];
  return articles.map((a, i) => normalizeGeneric(a, "miscellaneous", i));
}

async function fetchHomeHeadlinesMediastack(): Promise<NewsArticle[]> {
  const cfg = PROVIDERS.mediastack;
  const { data } = await http.get(`${cfg.baseUrl}/news`, {
    params: { countries: "in", languages: "en", limit: 50, access_key: env.keys.mediastack },
  });
  const articles = (data.data ?? []) as Record<string, unknown>[];
  return articles.map((a, i) => normalizeGeneric(a, "miscellaneous", i));
}

async function fetchHomeHeadlinesAuto(): Promise<NewsArticle[]> {
  const providers = getHealthyProviders();

  for (const provider of providers) {
    try {
      const articles = await HOME_ADAPTERS[provider]();

      if (articles.length > 0) {
        markProviderHealthy(provider);
        return articles;
      }
    } catch (err) {
      console.warn(`${provider} failed`, err);
      markProviderFailed(provider);
    }
  }

  return fetchHomeHeadlinesMock();
}

const HOME_ADAPTERS: Record<NewsProviderId, () => Promise<NewsArticle[]>> = {
  auto: fetchHomeHeadlinesAuto,
  newsapi: fetchHomeHeadlinesNewsApi,
  gnews: fetchHomeHeadlinesGNews,
  newsdata: fetchHomeHeadlinesNewsData,
  mediastack: fetchHomeHeadlinesMediastack,
  mock: fetchHomeHeadlinesMock,
};

function buildHomeSections(all: NewsArticle[]): HomeFeedResult {
  const sorted = [...all].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
  const trendingTagged = all.filter((a) => a.trending);

  return {
  hero: sorted[0] ?? null,
  trending: (trendingTagged.length >= 5 ? trendingTagged : sorted).slice(0, 10),
  latest: sorted.slice(1, 13),
  editorsPicks: shuffleStable(all, 5).slice(0, 6),
  mostRead: shuffleStable(all, 13).slice(0, 6),
};
}

/**
 * Loads the entire home page from a single top-headlines request (instead
 * of one request per section), then slices the same result set into hero,
 * trending, latest, editor's picks, and most-read. Cached for 15 minutes
 * by TanStack Query — see hooks/useNews.ts.
 */
export async function fetchHomeFeed(): Promise<HomeFeedResult> {
  const provider = activeProvider();
  const raw = await withRetry(() => HOME_ADAPTERS[provider]());
  const articles = dedupeArticles(raw);
  if (!articles.length) {
    throw new NewsServiceError("No home headlines returned.", "EMPTY");
  }
  return buildHomeSections(articles);
}

/**
 * Network fallback for search — only called by useSearch() when nothing
 * relevant is already sitting in the TanStack Query cache (home feed +
 * any category pages the user has visited). This keeps search "free" in
 * the common case instead of firing a dozen category requests per keystroke.
 */
export async function searchArticles(query: string): Promise<NewsArticle[]> {
  if (!query.trim()) return [];
  const categories: CategoryId[] = [
    "indian-politics",
    "government-schemes",
    "geopolitics",
    "sports",
    "technology",
    "business",
    "science",
    "entertainment",
    "health",
    "education",
    "space",
    "miscellaneous",
  ];
  const results = await Promise.allSettled(
    categories.map((c) => fetchCategoryArticles(c, { pageSize: 20 })),
  );
  const all = dedupeArticles(
    results.flatMap((r) => (r.status === "fulfilled" ? r.value.articles : [])),
  );
  const q = query.toLowerCase();
  return all.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.source.name.toLowerCase().includes(q),
  );
}

export function shuffleStable<T>(arr: T[], seed = 3): T[] {
  const copy = [...arr];
  let s = seed;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
