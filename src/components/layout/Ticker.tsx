import type { NewsArticle } from "@/types/news";

interface TickerProps {
  articles: NewsArticle[];
  onOpen: (article: NewsArticle) => void;
}

/** The dashboard's signature element — a wire-service style scrolling feed. */
export function Ticker({ articles, onOpen }: TickerProps) {
  if (!articles.length) return null;
  const loop = [...articles, ...articles];

  return (
    <div className="overflow-hidden border-b border-[var(--line)] bg-[var(--bg-raised)]">
      <div className="flex items-center">
        <div className="font-mono z-10 flex shrink-0 items-center gap-2 bg-[var(--color-signal)] px-3 py-2 text-xs font-bold uppercase tracking-wider text-white">
          <span className="live-dot h-1.5 w-1.5 rounded-full bg-white" />
          The Wire
        </div>
        <div className="ticker-track flex shrink-0 whitespace-nowrap">
          {loop.map((article, i) => (
            <button
              key={`${article.id}-${i}`}
              onClick={() => onOpen(article)}
              className="font-mono px-6 py-2 text-xs text-[var(--fg-muted)] transition-colors hover:text-[var(--color-accent)]"
            >
              {article.title}
              <span className="ml-6 text-[var(--fg-subtle)]">/</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
