import type { MouseEvent } from "react";
import { motion } from "framer-motion";
import { Bookmark, BookmarkCheck, Clock, Share2 } from "lucide-react";
import type { NewsArticle } from "@/types/news";
import { getCategory } from "@/constants/categories";
import { formatRelativeTime } from "@/utils/format";
import { useBookmarks } from "@/contexts/BookmarksContext";
import { toast } from "sonner";
import { cn } from "@/lib/cn";

interface NewsCardProps {
  article: NewsArticle;
  onOpen: (article: NewsArticle) => void;
  layout?: "grid" | "row";
  index?: number;
}

export function NewsCard({ article, onOpen, layout = "grid", index = 0 }: NewsCardProps) {
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const category = getCategory(article.category);
  const bookmarked = isBookmarked(article.id);

  async function handleShare(e: MouseEvent) {
    e.stopPropagation();
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, url: article.url });
      } else {
        await navigator.clipboard.writeText(article.url);
        toast.success("Link copied to clipboard");
      }
    } catch {
      /* user cancelled share — ignore */
    }
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.03 }}
      whileHover={{ y: -4 }}
      onClick={() => onOpen(article)}
      className={cn(
        "group cursor-pointer overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg-raised)] shadow-[var(--shadow-card)] transition-shadow hover:shadow-lg",
        layout === "row" && "flex gap-4",
      )}
      role="button"
      tabIndex={0}
      aria-label={`Open article: ${article.title}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(article);
        }
      }}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-[var(--bg)]",
          layout === "row" ? "h-28 w-40 shrink-0 rounded-l-2xl" : "h-44 w-full",
        )}
      >
        {article.imageUrl ? (
          <img
            src={article.imageUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-3xl">
            {category?.emoji}
          </div>
        )}
        <span className="absolute left-2 top-2 rounded-full border border-[var(--line)] bg-[var(--bg)]/85 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide backdrop-blur">
          {category?.emoji} {category?.label}
        </span>
        {article.trending && (
          <span className="absolute right-2 top-2 rounded-full bg-[var(--color-signal)] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
            Trending
          </span>
        )}
      </div>

      <div className={cn("flex flex-1 flex-col gap-2 p-4", layout === "row" && "py-3 pl-0")}>
        <h3 className="font-display line-clamp-2 text-base font-semibold leading-snug">
          {article.title}
        </h3>
        {layout === "grid" && (
          <p className="line-clamp-2 text-sm text-[var(--fg-muted)]">{article.summary}</p>
        )}

        <div className="mt-auto flex items-center justify-between pt-1">
          <div className="font-mono flex items-center gap-2 text-[11px] text-[var(--fg-subtle)]">
            <span className="font-semibold text-[var(--fg-muted)]">{article.source.name}</span>
            <span aria-hidden>·</span>
            <span className="flex items-center gap-1">
              <Clock size={11} /> {formatRelativeTime(article.publishedAt)}
            </span>
            <span aria-hidden>·</span>
            <span>{article.readingTimeMinutes} min read</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              aria-label={bookmarked ? "Remove bookmark" : "Save bookmark"}
              onClick={(e) => {
                e.stopPropagation();
                toggleBookmark(article);
              }}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-[var(--bg)]",
                bookmarked ? "text-[var(--color-accent)]" : "text-[var(--fg-subtle)]",
              )}
            >
              {bookmarked ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
            </button>
            <button
              aria-label="Share article"
              onClick={handleShare}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--fg-subtle)] transition hover:bg-[var(--bg)] hover:text-[var(--fg)]"
            >
              <Share2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
