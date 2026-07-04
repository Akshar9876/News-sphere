import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import type { CategoryFilters, CategoryId, NewsArticle } from "@/types/news";
import { getCategory } from "@/constants/categories";
import { useCategoryFeed } from "@/hooks/useNews";
import { useShell } from "@/layouts/AppShell";
import { FilterBar } from "@/components/news/FilterBar";
import { NewsCard } from "@/components/news/NewsCard";
import { SkeletonGrid } from "@/components/news/SkeletonCard";
import { EmptyState, ErrorStateView } from "@/components/common/StateViews";
import { Button } from "@/components/ui/Button";

const DEFAULT_FILTERS: CategoryFilters = {
  dateRange: "all",
  region: "all",
  source: "all",
  sort: "newest",
  query: "",
};

function applyFilters(articles: NewsArticle[], filters: CategoryFilters): NewsArticle[] {
  let result = [...articles];
  const now = Date.now();

  if (filters.dateRange !== "all") {
    const cutoffHours = { today: 24, "24h": 24, week: 24 * 7 }[filters.dateRange];
    result = result.filter((a) => now - new Date(a.publishedAt).getTime() <= cutoffHours * 3600 * 1000);
  }
  if (filters.region !== "all") {
    result = result.filter((a) =>
      filters.region === "india" ? a.country === "India" : a.country !== "India",
    );
  }
  if (filters.query.trim()) {
    const q = filters.query.toLowerCase();
    result = result.filter(
      (a) => a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q),
    );
  }
  if (filters.sort === "newest") {
    result.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  } else if (filters.sort === "oldest") {
    result.sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime());
  } else {
    result.sort((a, b) => Number(b.trending) - Number(a.trending));
  }
  return result;
}

export function CategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const { openArticle } = useShell();
  const [filters, setFilters] = useState<CategoryFilters>(DEFAULT_FILTERS);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const category = getCategory(categoryId ?? "");
  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useCategoryFeed((categoryId ?? "miscellaneous") as CategoryId);

  useEffect(() => {
    setFilters(DEFAULT_FILTERS);
  }, [categoryId]);

  // Infinite scroll via IntersectionObserver, with a manual button as fallback.
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNextPage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const allArticles = useMemo(
    () => data?.pages.flatMap((p) => p.articles) ?? [],
    [data],
  );
  const filteredArticles = useMemo(() => applyFilters(allArticles, filters), [allArticles, filters]);

  if (!category) {
    return <EmptyState title="Category not found" description="This category doesn't exist." />;
  }

  if (isError) {
    return (
      <ErrorStateView
        message={error instanceof Error ? error.message : undefined}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display flex items-center gap-2 text-2xl font-bold">
            <span>{category.emoji}</span> {category.label}
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">{category.description}</p>
        </div>
      </div>

      <FilterBar
        filters={filters}
        onChange={(patch) => setFilters((f) => ({ ...f, ...patch }))}
        onRefresh={() => refetch()}
        isFetching={isFetching}
      />

      {isLoading ? (
        <SkeletonGrid count={8} />
      ) : filteredArticles.length === 0 ? (
        <EmptyState
          title="No stories match these filters"
          description="Try widening your date range or clearing the search box."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredArticles.map((article, i) => (
            <NewsCard key={article.id} article={article} onOpen={openArticle} index={i} />
          ))}
        </div>
      )}

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="h-1" />

      <div className="flex justify-center py-4">
        {hasNextPage ? (
          <Button
            variant="outline"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? "Loading more…" : "Load more stories"}
          </Button>
        ) : (
          allArticles.length > 0 && (
            <p className="text-xs text-[var(--fg-subtle)]">You've reached the end of the feed.</p>
          )
        )}
      </div>
    </div>
  );
}
