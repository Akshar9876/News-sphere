import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import type { Bookmark, NewsArticle } from "@/types/news";

const STORAGE_KEY = "newssphere:bookmarks";

interface BookmarksContextValue {
  bookmarks: Bookmark[];
  isBookmarked: (articleId: string) => boolean;
  toggleBookmark: (article: NewsArticle) => void;
  removeBookmark: (articleId: string) => void;
  clearBookmarks: () => void;
}

const BookmarksContext = createContext<BookmarksContextValue | null>(null);

function loadBookmarks(): Bookmark[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Bookmark[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function BookmarksProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => loadBookmarks());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
  }, [bookmarks]);

  const isBookmarked = useCallback(
    (articleId: string) => bookmarks.some((b) => b.articleId === articleId),
    [bookmarks],
  );

  const toggleBookmark = useCallback((article: NewsArticle) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.articleId === article.id);
      if (exists) {
        toast("Removed from bookmarks");
        return prev.filter((b) => b.articleId !== article.id);
      }
      toast.success("Saved to bookmarks");
      return [{ articleId: article.id, article, savedAt: new Date().toISOString() }, ...prev];
    });
  }, []);

  const removeBookmark = useCallback((articleId: string) => {
    setBookmarks((prev) => prev.filter((b) => b.articleId !== articleId));
  }, []);

  const clearBookmarks = useCallback(() => {
    setBookmarks([]);
    toast("All bookmarks cleared");
  }, []);

  const value = useMemo(
    () => ({ bookmarks, isBookmarked, toggleBookmark, removeBookmark, clearBookmarks }),
    [bookmarks, isBookmarked, toggleBookmark, removeBookmark, clearBookmarks],
  );

  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
}

export function useBookmarks() {
  const ctx = useContext(BookmarksContext);
  if (!ctx) throw new Error("useBookmarks must be used within BookmarksProvider");
  return ctx;
}
