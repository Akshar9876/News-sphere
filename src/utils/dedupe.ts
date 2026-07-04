import type { NewsArticle } from "@/types/news";

/**
 * Removes duplicate stories that different providers/categories often
 * return more than once — keyed by canonical URL, falling back to a
 * normalized title when a provider omits the URL.
 */
export function dedupeArticles(articles: NewsArticle[]): NewsArticle[] {
  const seen = new Set<string>();
  const result: NewsArticle[] = [];

  for (const article of articles) {
    const key =
      article.url && article.url !== "#"
        ? article.url.trim().toLowerCase()
        : article.title.trim().toLowerCase();

    if (seen.has(key)) continue;
    seen.add(key);
    result.push(article);
  }

  return result;
}
