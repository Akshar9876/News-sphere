import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ChevronsLeft,
  ChevronsRight,
  Home,
  Bookmark,
  Settings,
  type LucideIcon,
} from "lucide-react";
import * as Icons from "lucide-react";
import { CATEGORIES } from "@/constants/categories";
import { prefetchCategoryFeed } from "@/hooks/useNews";
import type { CategoryId } from "@/types/news";
import { cn } from "@/lib/cn";

const iconMap = Icons as unknown as Record<string, LucideIcon>;

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const queryClient = useQueryClient();

  return (
    <motion.aside
      animate={{ width: collapsed ? 76 : 248 }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      className="sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 flex-col border-r border-[var(--line)] bg-[var(--bg)] py-4 lg:flex"
    >
      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        <SidebarLink
          to="/"
          icon={Home}
          label="Home"
          active={location.pathname === "/"}
          collapsed={collapsed}
        />
        <div className="my-3 border-t border-[var(--line)]" />
        {CATEGORIES.map((cat) => {
          const Icon = iconMap[cat.icon] ?? Home;
          return (
            <SidebarLink
              key={cat.id}
              to={`/category/${cat.id}`}
              icon={Icon}
              label={cat.label}
              active={location.pathname === `/category/${cat.id}`}
              collapsed={collapsed}
              onHover={() => prefetchCategoryFeed(queryClient, cat.id as CategoryId)}
            />
          );
        })}
        <div className="my-3 border-t border-[var(--line)]" />
        <SidebarLink
          to="/bookmarks"
          icon={Bookmark}
          label="Bookmarks"
          active={location.pathname === "/bookmarks"}
          collapsed={collapsed}
        />
        <SidebarLink
          to="/settings"
          icon={Settings}
          label="Settings"
          active={location.pathname === "/settings"}
          collapsed={collapsed}
        />
      </nav>

      <button
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="mx-3 mt-2 flex h-9 items-center justify-center gap-2 rounded-lg text-[var(--fg-subtle)] transition hover:bg-[var(--bg-raised)] hover:text-[var(--fg)]"
      >
        {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
      </button>
    </motion.aside>
  );
}

function SidebarLink({
  to,
  icon: Icon,
  label,
  active,
  collapsed,
  onHover,
}: {
  to: string;
  icon: LucideIcon;
  label: string;
  active: boolean;
  collapsed: boolean;
  onHover?: () => void;
}) {
  return (
    <Link
      to={to}
      title={collapsed ? label : undefined}
      onMouseEnter={onHover}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-[var(--color-accent)]/15 text-[var(--color-accent)]"
          : "text-[var(--fg-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--fg)]",
      )}
    >
      <Icon size={18} className="shrink-0" />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );
}
