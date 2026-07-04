import { Link, useLocation } from "react-router-dom";
import { Home, LayoutGrid, Bookmark, Settings, Search } from "lucide-react";
import { cn } from "@/lib/cn";

interface BottomNavProps {
  onOpenSearch: () => void;
}

export function BottomNav({ onOpenSearch }: BottomNavProps) {
  const location = useLocation();

  const items = [
    { to: "/", icon: Home, label: "Home" },
    { to: "/category/miscellaneous", icon: LayoutGrid, label: "Categories" },
    { to: "__search__", icon: Search, label: "Search" },
    { to: "/bookmarks", icon: Bookmark, label: "Saved" },
    { to: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[var(--line)] bg-[var(--bg)]/95 py-2 backdrop-blur-md lg:hidden">
      {items.map((item) => {
        const active = location.pathname === item.to;
        if (item.to === "__search__") {
          return (
            <button
              key="search"
              onClick={onOpenSearch}
              className="flex flex-col items-center gap-0.5 px-3 py-1 text-[var(--fg-muted)]"
              aria-label="Search"
            >
              <item.icon size={20} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        }
        return (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1 transition-colors",
              active ? "text-[var(--color-accent)]" : "text-[var(--fg-muted)]",
            )}
          >
            <item.icon size={20} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
