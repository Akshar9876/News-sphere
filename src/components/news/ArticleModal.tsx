import { Bookmark, BookmarkCheck, Copy, ExternalLink, Share2 } from "lucide-react";
import { toast } from "sonner";
import type { NewsArticle } from "@/types/news";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getCategory } from "@/constants/categories";
import { formatFullDate, formatRelativeTime } from "@/utils/format";
import { useBookmarks } from "@/contexts/BookmarksContext";

interface ArticleModalProps {
  article: NewsArticle | null;
  onClose: () => void;
}

export function ArticleModal({ article, onClose }: ArticleModalProps) {
  const { isBookmarked, toggleBookmark } = useBookmarks();

  if (!article) {
    return <Modal open={false} onClose={onClose}>{null}</Modal>;
  }

  const category = getCategory(article.category);
  const bookmarked = isBookmarked(article.id);

  async function handleShare() {
    if (!article) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, url: article.url });
      } else {
        await navigator.clipboard.writeText(article.url);
        toast.success("Link copied to clipboard");
      }
    } catch {
      /* ignore cancellation */
    }
  }

  async function handleCopyLink() {
    if (!article) return;
    await navigator.clipboard.writeText(article.url);
    toast.success("Link copied");
  }

  return (
    <Modal open={!!article} onClose={onClose} labelledBy="article-modal-title" className="p-0">
      {article.imageUrl && (
        <div className="h-64 w-full overflow-hidden sm:h-80">
          <img src={article.imageUrl} alt="" className="h-full w-full object-cover" />
        </div>
      )}

      <div className="space-y-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">
            {category?.emoji} {category?.label}
          </Badge>
          {article.trending && <Badge tone="signal">Trending</Badge>}
          <Badge tone="teal">{article.country}</Badge>
        </div>

        <h1 id="article-modal-title" className="font-display text-2xl font-bold leading-tight sm:text-3xl">
          {article.title}
        </h1>

        <div className="font-mono flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--fg-subtle)]">
          <span className="font-semibold text-[var(--fg-muted)]">{article.source.name}</span>
          <span aria-hidden>·</span>
          {article.author && (
            <>
              <span>By {article.author}</span>
              <span aria-hidden>·</span>
            </>
          )}
          <span title={formatFullDate(article.publishedAt)}>
            {formatRelativeTime(article.publishedAt)}
          </span>
          <span aria-hidden>·</span>
          <span>{article.readingTimeMinutes} min read</span>
        </div>

        <p className="text-[15px] leading-relaxed text-[var(--fg-muted)]">
          {article.content ?? article.summary}
        </p>

        <div className="flex flex-wrap gap-2 border-t border-[var(--line)] pt-5">
          <a href={article.url} target="_blank" rel="noopener noreferrer">
            <Button variant="accent">
              Read Original <ExternalLink size={15} />
            </Button>
          </a>
          <Button variant="outline" onClick={() => toggleBookmark(article)}>
            {bookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
            {bookmarked ? "Saved" : "Bookmark"}
          </Button>
          <Button variant="ghost" onClick={handleShare}>
            <Share2 size={15} /> Share
          </Button>
          <Button variant="ghost" onClick={handleCopyLink}>
            <Copy size={15} /> Copy link
          </Button>
        </div>
      </div>
    </Modal>
  );
}
