import { motion } from "framer-motion";
import { Clock, Radio } from "lucide-react";
import type { NewsArticle } from "@/types/news";
import { getCategory } from "@/constants/categories";
import { formatRelativeTime } from "@/utils/format";
import { Skeleton } from "@/components/ui/Skeleton";

interface HeroStoryProps {
  article: NewsArticle | null | undefined;
  loading?: boolean;
  onOpen: (article: NewsArticle) => void;
}

export function HeroStory({ article, loading, onOpen }: HeroStoryProps) {
  if (loading || !article) {
    return (
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Skeleton className="h-[360px] w-full rounded-3xl" />
        <div className="space-y-3">
          <Skeleton className="h-[172px] w-full rounded-2xl" />
          <Skeleton className="h-[172px] w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  const category = getCategory(article.category);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      onClick={() => onOpen(article)}
      role="button"
      tabIndex={0}
      className="group relative flex min-h-[360px] cursor-pointer flex-col justify-end overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--bg-raised)] shadow-[var(--shadow-card)]"
    >
      {article.imageUrl && (
        <img
          src={article.imageUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

      <div className="relative z-10 flex items-center gap-2 px-6 pt-6 sm:px-8">
        <span className="live-dot h-2 w-2 rounded-full bg-[var(--color-signal)]" />
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-white/90">
          Breaking · {category?.label}
        </span>
      </div>

      <div className="relative z-10 space-y-3 p-6 sm:p-8">
        <h1 className="font-display max-w-2xl text-2xl font-bold leading-tight text-white sm:text-4xl">
          {article.title}
        </h1>
        <p className="line-clamp-2 max-w-xl text-sm text-white/80 sm:text-base">
          {article.summary}
        </p>
        <div className="font-mono flex items-center gap-3 pt-1 text-xs text-white/70">
          <span className="flex items-center gap-1">
            <Radio size={12} /> {article.source.name}
          </span>
          <span aria-hidden>·</span>
          <span className="flex items-center gap-1">
            <Clock size={12} /> {formatRelativeTime(article.publishedAt)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
