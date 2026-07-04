import { useCallback, useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { BottomNav } from "@/components/layout/BottomNav";
import { Footer } from "@/components/layout/Footer";
import { Ticker } from "@/components/layout/Ticker";
import { SearchModal } from "@/components/search/SearchModal";
import { ArticleModal } from "@/components/news/ArticleModal";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useHomeFeed } from "@/hooks/useNews";
import type { NewsArticle } from "@/types/news";

interface ShellContext {
  openArticle: (article: NewsArticle) => void;
}

export function useShell() {
  return useOutletContext<ShellContext>();
}

export function AppShell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const queryClient = useQueryClient();
  const { data: home } = useHomeFeed();

  useKeyboardShortcut({ key: "k", metaOrCtrl: true, onTrigger: () => setSearchOpen(true) });

  const openArticle = useCallback((article: NewsArticle) => setActiveArticle(article), []);

  async function handleRefresh() {
    setIsRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ["news"] });
    setTimeout(() => setIsRefreshing(false), 500);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        onOpenSearch={() => setSearchOpen(true)}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />
      <Ticker articles={home?.trending ?? []} onOpen={openArticle} />

      <div className="mx-auto flex w-full max-w-[1600px] flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 pb-24 pt-6 sm:px-6 lg:pb-6">
          <Outlet context={{ openArticle } satisfies ShellContext} />
        </main>
      </div>

      <Footer />
      <BottomNav onOpenSearch={() => setSearchOpen(true)} />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onOpenArticle={openArticle}
      />
      <ArticleModal article={activeArticle} onClose={() => setActiveArticle(null)} />
    </div>
  );
}
