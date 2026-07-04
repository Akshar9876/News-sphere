import { Link } from "react-router-dom";
import { Bookmark, Moon, RotateCw, Search, Settings, Sun, SunMoon, Radio } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useClock } from "@/hooks/useClock";
import { formatClock, formatFullDate } from "@/utils/format";
import { cn } from "@/lib/cn";

interface HeaderProps {
  onOpenSearch: () => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

const THEME_ICONS = { light: Sun, dark: Moon, system: SunMoon } as const;

export function Header({ onOpenSearch, onRefresh, isRefreshing }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const now = useClock();
  const ThemeIcon = THEME_ICONS[theme];

  function cycleTheme() {
    setTheme(theme === "light" ? "dark" : theme === "dark" ? "system" : "light");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--bg)]/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-ink)] text-[var(--color-accent)]">
            <Radio size={18} />
          </span>
          <span className="font-display hidden text-lg font-bold sm:inline">
            NewsSphere <span className="text-[var(--color-accent)]">India</span>
          </span>
        </Link>

        <button
          onClick={onOpenSearch}
          className="flex h-10 flex-1 max-w-md items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg-raised)] px-4 text-sm text-[var(--fg-subtle)] transition hover:border-[var(--color-accent)]/50"
          aria-label="Open search"
        >
          <Search size={15} />
          <span className="hidden sm:inline">Search everything…</span>
          <span className="sm:hidden">Search…</span>
          <kbd className="font-mono ml-auto hidden rounded border border-[var(--line)] bg-[var(--bg)] px-1.5 py-0.5 text-[10px] sm:inline">
            Ctrl K
          </kbd>
        </button>

        <div className="font-mono hidden flex-col items-end text-right text-xs leading-tight text-[var(--fg-subtle)] lg:flex">
          <span>{formatFullDate(now.toISOString())}</span>
          <span className="font-semibold text-[var(--fg-muted)]">{formatClock(now)}</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onRefresh}
            aria-label="Refresh news"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--fg-muted)] transition hover:bg-[var(--bg-raised)] hover:text-[var(--fg)]"
          >
            <RotateCw size={17} className={cn(isRefreshing && "animate-spin")} />
          </button>
          <button
            onClick={cycleTheme}
            aria-label={`Switch theme (current: ${theme})`}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--fg-muted)] transition hover:bg-[var(--bg-raised)] hover:text-[var(--fg)]"
          >
            <ThemeIcon size={17} />
          </button>
          <Link
            to="/bookmarks"
            aria-label="Bookmarks"
            className="hidden h-10 w-10 items-center justify-center rounded-full text-[var(--fg-muted)] transition hover:bg-[var(--bg-raised)] hover:text-[var(--fg)] sm:flex"
          >
            <Bookmark size={17} />
          </Link>
          <Link
            to="/settings"
            aria-label="Settings"
            className="hidden h-10 w-10 items-center justify-center rounded-full text-[var(--fg-muted)] transition hover:bg-[var(--bg-raised)] hover:text-[var(--fg)] sm:flex"
          >
            <Settings size={17} />
          </Link>
          <div
            className="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-accent)]/20 text-xs font-bold text-[var(--color-accent)]"
            title="Guest reader"
          >
            NS
          </div>
        </div>
      </div>
    </header>
  );
}
