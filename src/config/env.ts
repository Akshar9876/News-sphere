import type { NewsProviderId } from "@/types/news";

/**
 * Single source of truth for environment configuration.
 * Never read `import.meta.env` anywhere else in the app.
 */
export const env = {
  provider: (import.meta.env.VITE_NEWS_PROVIDER as NewsProviderId) || "gnews",
  keys: {
    newsapi: import.meta.env.VITE_NEWSAPI_KEY || "",
    gnews: import.meta.env.VITE_GNEWS_KEY || "",
    newsdata: import.meta.env.VITE_NEWSDATA_KEY || "",
    mediastack: import.meta.env.VITE_MEDIASTACK_KEY || "",
  },
  defaultRefreshIntervalMinutes: Number(
    import.meta.env.VITE_DEFAULT_REFRESH_INTERVAL || 15,
  ),
  appName: "NewsSphere India",
  appVersion: "1.0.0",
} as const;
