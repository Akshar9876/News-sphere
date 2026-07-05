/** Canonical category identifiers used throughout the app. */
export type CategoryId =
  | "indian-politics"
  | "government-schemes"
  | "geopolitics"
  | "sports"
  | "technology"
  | "business"
  | "science"
  | "entertainment"
  | "health"
  | "education"
  | "space"
  | "miscellaneous";

export interface Category {
  id: CategoryId;
  label: string;
  icon: string; // lucide-react icon name
  emoji: string;
  keywords: string[];
  description: string;
}

export interface NewsSource {
  id: string;
  name: string;
  trusted: boolean;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content?: string;
  url: string;
  imageUrl: string | null;
  source: NewsSource;
  author: string | null;
  publishedAt: string; // ISO string
  category: CategoryId;
  country: string;
  readingTimeMinutes: number;
  trending?: boolean;
}

export interface APIResponse<T> {
  status: "ok" | "error";
  totalResults: number;
  articles: T[];
  message?: string;
}

export interface SearchResult {
  query: string;
  results: NewsArticle[];
  tookMs: number;
}

export interface Bookmark {
  articleId: string;
  article: NewsArticle;
  savedAt: string; // ISO string
}

export type ThemeMode = "light" | "dark" | "system";

export type NewsProviderId = "newsapi" | "auto" | "newsapi" | "gnews" | "newsdata" | "mediastack" |"mock" ;

export type SortOrder = "newest" | "oldest" | "trending";

export type DateRangeFilter = "today" | "24h" | "week" | "all";

export type RegionFilter = "all" | "india" | "international";

export interface CategoryFilters {
  dateRange: DateRangeFilter;
  region: RegionFilter;
  source: string | "all";
  sort: SortOrder;
  query: string;
}

export interface AppSettings {
  provider: NewsProviderId;
  refreshIntervalMinutes: number;
  defaultCategory: CategoryId | "home";
  defaultTheme: ThemeMode;
  imageQuality: "low" | "medium" | "high";
  animationsEnabled: boolean;
  compactMode: boolean;
}

export interface CategoryFetchResult {
  articles: NewsArticle[];
}

export interface HomeFeedResult {
  hero: NewsArticle | null;
  trending: NewsArticle[];
  latest: NewsArticle[];
  editorsPicks: NewsArticle[];
  mostRead: NewsArticle[];
}
