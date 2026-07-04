import { motion } from "framer-motion";
import type { NewsArticle } from "@/types/news";
import { formatRelativeTime } from "@/utils/format";
import { Skeleton } from "@/components/ui/Skeleton";

interface TrendingListProps {
  articles: NewsArticle[];
  loading?: boolean;
  onOpen: (article: NewsArticle) => void;
}

/**
 * Numbering here is meaningful, not decorative — it's an actual
 * trending rank, so it earns the 01/02/03 treatment.
 */
export function TrendingList({ articles, loading, onOpen }: TrendingListProps) {
  if (loading) {
    return (
      <div className="space-y-4 rounded-2xl border border-[var(--line)] bg-[var(--bg-raised)] p-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg-raised)] p-5">
      <h2 className="font-display mb-4 text-lg font-semibold">Trending Now</h2>
      <ol className="divide-y divide-[var(--line)]">
        {articles.slice(0, 6).map((article, i) => (
          <motion.li
            key={article.id}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <button
              onClick={() => onOpen(article)}
              className="flex w-full items-start gap-3 py-3 text-left transition-colors hover:text-[var(--color-accent)]"
            >
              <span className="font-mono text-lg font-bold text-[var(--fg-subtle)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-medium leading-snug">{article.title}</p>
                <p className="font-mono mt-1 text-[11px] text-[var(--fg-subtle)]">
                  {article.source.name} · {formatRelativeTime(article.publishedAt)}
                </p>
              </div>
            </button>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
