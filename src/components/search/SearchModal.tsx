import { useEffect, useState } from "react";
import { Search as SearchIcon, Loader2, Zap } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { NewsCard } from "@/components/news/NewsCard";
import { EmptyState } from "@/components/common/StateViews";
import { useDebounce } from "@/hooks/useDebounce";
import { useSearch } from "@/hooks/useNews";
import type { NewsArticle } from "@/types/news";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onOpenArticle: (article: NewsArticle) => void;
}

export function SearchModal({ open, onClose, onOpenArticle }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 350);
  const { results, isFetching, source } = useSearch(debouncedQuery);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} labelledBy="search-modal-title" className="max-w-2xl">
      <div className="border-b border-[var(--line)] p-5">
        <h2 id="search-modal-title" className="sr-only">
          Search articles
        </h2>
        <div className="relative">
          <SearchIcon
            size={16}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--fg-subtle)]"
          />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search headlines, sources, topics…"
            className="h-12 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] pl-11 pr-4 text-sm outline-none focus:border-[var(--color-accent)]"
          />
          {isFetching && (
            <Loader2
              size={16}
              className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-[var(--fg-subtle)]"
            />
          )}
        </div>
        {source === "cache" && results.length > 0 && (
          <p className="font-mono mt-2 flex items-center gap-1 text-[11px] text-[var(--fg-subtle)]">
            <Zap size={11} className="text-[var(--color-accent)]" /> Instant results from already-loaded
            stories
          </p>
        )}
      </div>

      <div className="max-h-[60vh] overflow-y-auto p-5">
        {debouncedQuery.trim().length <= 1 ? (
          <EmptyState
            title="Search across every story"
            description="Type at least two characters to search headlines, summaries, and sources."
            icon={<SearchIcon size={20} />}
          />
        ) : results.length > 0 ? (
          <div className="space-y-3">
            {results.slice(0, 12).map((article, i) => (
              <NewsCard
                key={article.id}
                article={article}
                layout="row"
                index={i}
                onOpen={(a) => {
                  onOpenArticle(a);
                  onClose();
                }}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No matches found"
            description={`Nothing matched "${debouncedQuery}". Try a different term.`}
          />
        )}
      </div>
    </Modal>
  );
}
