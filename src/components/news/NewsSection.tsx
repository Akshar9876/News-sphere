import type { ReactNode } from "react";
import type { NewsArticle } from "@/types/news";
import { NewsCard } from "@/components/news/NewsCard";
import { SkeletonGrid } from "@/components/news/SkeletonCard";
import { EmptyState } from "@/components/common/StateViews";

interface NewsSectionProps {
  title: string;
  icon?: ReactNode;
  articles: NewsArticle[];
  loading?: boolean;
  onOpen: (article: NewsArticle) => void;
  columns?: 3 | 4;
}

export function NewsSection({
  title,
  icon,
  articles,
  loading,
  onOpen,
  columns = 4,
}: NewsSectionProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        {icon}
        <h2 className="font-display text-xl font-semibold">{title}</h2>
      </div>

      {loading ? (
        <SkeletonGrid count={columns} />
      ) : articles.length === 0 ? (
        <EmptyState />
      ) : (
        <div
          className={
            columns === 3
              ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
              : "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          }
        >
          {articles.map((article, i) => (
            <NewsCard key={article.id} article={article} onOpen={onOpen} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
