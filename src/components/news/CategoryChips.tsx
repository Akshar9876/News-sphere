import { Link, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { CATEGORIES } from "@/constants/categories";
import { prefetchCategoryFeed } from "@/hooks/useNews";
import { cn } from "@/lib/cn";

export function CategoryChips() {
  const location = useLocation();
  const queryClient = useQueryClient();

  return (
    <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {CATEGORIES.map((cat) => {
        const active = location.pathname === `/category/${cat.id}`;
        return (
          <Link
            key={cat.id}
            to={`/category/${cat.id}`}
            onMouseEnter={() => prefetchCategoryFeed(queryClient, cat.id)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
              active
                ? "border-[var(--color-accent)] bg-[var(--color-accent)]/15 text-[var(--color-accent)]"
                : "border-[var(--line)] bg-[var(--bg-raised)] text-[var(--fg-muted)] hover:text-[var(--fg)]",
            )}
          >
            <span>{cat.emoji}</span>
            {cat.label}
          </Link>
        );
      })}
    </div>
  );
}
