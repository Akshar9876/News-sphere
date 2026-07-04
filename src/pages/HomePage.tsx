import { Sparkles, Flame, LayoutGrid } from "lucide-react";
import { useHomeFeed } from "@/hooks/useNews";
import { useShell } from "@/layouts/AppShell";
import { HeroStory } from "@/components/news/HeroStory";
import { TrendingList } from "@/components/news/TrendingList";
import { NewsSection } from "@/components/news/NewsSection";
import { CategoryChips } from "@/components/news/CategoryChips";
import { ErrorStateView } from "@/components/common/StateViews";
import { CATEGORIES } from "@/constants/categories";
import { Link } from "react-router-dom";

export function HomePage() {
  const { openArticle } = useShell();
  const { data, isLoading, isError, error, refetch } = useHomeFeed();

  if (isError) {
    return (
      <ErrorStateView
        message={error instanceof Error ? error.message : undefined}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10">
      <section className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <HeroStory article={data?.hero} loading={isLoading} onOpen={openArticle} />
        <TrendingList articles={data?.trending ?? []} loading={isLoading} onOpen={openArticle} />
      </section>

      <section>
        <h2 className="font-display mb-3 flex items-center gap-2 text-lg font-semibold">
          <LayoutGrid size={18} className="text-[var(--color-accent)]" /> Quick Categories
        </h2>
        <CategoryChips />
      </section>

      <NewsSection
        title="Latest News"
        icon={<Sparkles size={18} className="text-[var(--color-accent)]" />}
        articles={data?.latest ?? []}
        loading={isLoading}
        onOpen={openArticle}
      />

      <NewsSection
        title="Editor's Picks"
        icon={<Flame size={18} className="text-[var(--color-signal)]" />}
        articles={data?.editorsPicks ?? []}
        loading={isLoading}
        onOpen={openArticle}
        columns={3}
      />

      <NewsSection
        title="Most Read"
        articles={data?.mostRead ?? []}
        loading={isLoading}
        onOpen={openArticle}
        columns={3}
      />

      <section>
        <h2 className="font-display mb-3 text-lg font-semibold">Popular Topics</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.id}`}
              className="group flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg-raised)] p-4 transition hover:border-[var(--color-accent)]/50"
            >
              <span className="text-2xl">{cat.emoji}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{cat.label}</p>
                <p className="truncate text-xs text-[var(--fg-subtle)]">{cat.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
