import { useMemo } from "react";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from "@tanstack/react-query";
import type { CategoryFetchResult, CategoryId, HomeFeedResult, NewsArticle } from "@/types/news";
import { fetchCategoryArticles, fetchHomeFeed, searchArticles } from "@/services/newsService";
import { dedupeArticles } from "@/utils/dedupe";

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const PAGE_SIZE = 12;

export function categoryFeedQueryKey(category: CategoryId) {
  return ["news", "category", category] as const;
}

export function useHomeFeed() {
  return useQuery({
    queryKey: ["news", "home"],
    queryFn: fetchHomeFeed,
    staleTime: FIFTEEN_MINUTES,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

/** Infinite-scrolling feed for a category page — one request per page, cached 15 minutes. */
export function useCategoryFeed(category: CategoryId) {
  return useInfiniteQuery({
    queryKey: categoryFeedQueryKey(category),
    queryFn: ({ pageParam }) =>
      fetchCategoryArticles(category, { page: pageParam, pageSize: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.articles.length < PAGE_SIZE ? undefined : allPages.length + 1,
    staleTime: FIFTEEN_MINUTES,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

/**
 * Warms the cache for a category before the user clicks into it — call this
 * from onMouseEnter on category links/chips. If the data is already fresh,
 * TanStack Query treats this as a no-op (no extra request fired).
 */
export function prefetchCategoryFeed(queryClient: QueryClient, category: CategoryId) {
  return queryClient.prefetchInfiniteQuery({
    queryKey: categoryFeedQueryKey(category),
    queryFn: () => fetchCategoryArticles(category, { page: 1, pageSize: PAGE_SIZE }),
    initialPageParam: 1,
    staleTime: FIFTEEN_MINUTES,
  });
}

/** Pulls every article currently sitting in the query cache (home + visited categories). */
function collectCachedArticles(queryClient: QueryClient): NewsArticle[] {
  const collected: NewsArticle[] = [];

  const home = queryClient.getQueryData<HomeFeedResult>(["news", "home"]);
  if (home) {
    collected.push(
      ...(home.hero ? [home.hero] : []),
      ...home.trending,
      ...home.latest,
      ...home.editorsPicks,
      ...home.mostRead,
    );
  }

  queryClient
    .getQueryCache()
    .findAll({ queryKey: ["news", "category"] })
    .forEach((entry) => {
      const data = entry.state.data as InfiniteData<CategoryFetchResult> | undefined;
      data?.pages.forEach((page) => collected.push(...page.articles));
    });

  return dedupeArticles(collected);
}

interface UseSearchResult {
  results: NewsArticle[];
  isFetching: boolean;
  source: "cache" | "network" | "none";
}

/**
 * Search cached data first (home feed + any category the user has already
 * opened or hovered) and only falls through to a live network search — a
 * dozen category requests — when nothing relevant is already in memory.
 */
export function useSearch(query: string): UseSearchResult {
  const queryClient = useQueryClient();
  const trimmed = query.trim();

  const cachedResults = useMemo(() => {
    if (trimmed.length < 2) return [];
    const q = trimmed.toLowerCase();
    return collectCachedArticles(queryClient).filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.source.name.toLowerCase().includes(q),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trimmed, queryClient]);

  const shouldHitNetwork = trimmed.length > 1 && cachedResults.length === 0;

  const networkQuery = useQuery({
    queryKey: ["news", "search", trimmed],
    queryFn: () => searchArticles(trimmed),
    enabled: shouldHitNetwork,
    staleTime: 60 * 1000,
    retry: 1,
  });

  if (cachedResults.length > 0) {
    return { results: cachedResults, isFetching: false, source: "cache" };
  }
  if (shouldHitNetwork) {
    return {
      results: networkQuery.data ?? [],
      isFetching: networkQuery.isFetching,
      source: "network",
    };
  }
  return { results: [], isFetching: false, source: "none" };
}
