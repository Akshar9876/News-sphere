import type { NewsProviderId } from "@/types/news";

/**
 * Provider metadata — base URLs live here so switching providers is a
 * one-line config change (VITE_NEWS_PROVIDER in .env), never a code change.
 */
export interface ProviderConfig {
  id: NewsProviderId;
  label: string;
  baseUrl: string;
  docsUrl: string;
  requiresKey: boolean;
}

export const PROVIDERS: Record<NewsProviderId, ProviderConfig> = {
  auto: {
  id: "auto",
  label: "Automatic",
  baseUrl: "",
  docsUrl: "",
  requiresKey: false,
},
  newsapi: {
    id: "newsapi",
    label: "NewsAPI.org",
    baseUrl: "https://newsapi.org/v2",
    docsUrl: "https://newsapi.org/docs",
    requiresKey: true,
  },
  gnews: {
    id: "gnews",
    label: "GNews.io",
    baseUrl: "https://gnews.io/api/v4",
    docsUrl: "https://gnews.io/docs",
    requiresKey: true,
  },
  newsdata: {
    id: "newsdata",
    label: "NewsData.io",
    baseUrl: "https://newsdata.io/api/1",
    docsUrl: "https://newsdata.io/documentation",
    requiresKey: true,
  },
  mediastack: {
    id: "mediastack",
    label: "Mediastack",
    baseUrl: "http://api.mediastack.com/v1",
    docsUrl: "https://mediastack.com/documentation",
    requiresKey: true,
  },
  mock: {
  id: "mock",
  label: "Offline Sample Data",
  baseUrl: "",
  docsUrl: "",
  requiresKey: false,
  },
};
