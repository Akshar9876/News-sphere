import { useMemo, useState } from "react";
import { Bookmark as BookmarkIcon, Search, Trash2 } from "lucide-react";
import { useBookmarks } from "@/contexts/BookmarksContext";
import { useShell } from "@/layouts/AppShell";
import { NewsCard } from "@/components/news/NewsCard";
import { EmptyState } from "@/components/common/StateViews";
import { Button } from "@/components/ui/Button";

export function BookmarksPage() {
  const { bookmarks, clearBookmarks } = useBookmarks();
  const { openArticle } = useShell();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return bookmarks;
    const q = query.toLowerCase();
    return bookmarks.filter(
      (b) =>
        b.article.title.toLowerCase().includes(q) ||
        b.article.source.name.toLowerCase().includes(q),
    );
  }, [bookmarks, query]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display flex items-center gap-2 text-2xl font-bold">
            <BookmarkIcon size={22} className="text-[var(--color-accent)]" /> Bookmarks
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            {bookmarks.length} saved {bookmarks.length === 1 ? "story" : "stories"} — stored on
            this device.
          </p>
        </div>
        {bookmarks.length > 0 && (
          <Button variant="outline" size="sm" onClick={clearBookmarks}>
            <Trash2 size={14} /> Clear all
          </Button>
        )}
      </div>

      {bookmarks.length > 0 && (
        <div className="relative max-w-sm">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fg-subtle)]"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your bookmarks…"
            className="h-10 w-full rounded-full border border-[var(--line)] bg-[var(--bg-raised)] pl-9 pr-3 text-sm outline-none focus:border-[var(--color-accent)]"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          title={bookmarks.length === 0 ? "No bookmarks yet" : "No matches"}
          description={
            bookmarks.length === 0
              ? "Tap the bookmark icon on any story to save it here for later."
              : "Try a different search term."
          }
          icon={<BookmarkIcon size={20} />}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((b, i) => (
            <NewsCard key={b.articleId} article={b.article} onOpen={openArticle} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
