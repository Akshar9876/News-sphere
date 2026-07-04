import { ListFilter, RotateCw, Search } from "lucide-react";
import type { CategoryFilters, DateRangeFilter, RegionFilter, SortOrder } from "@/types/news";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

interface FilterBarProps {
  filters: CategoryFilters;
  onChange: (patch: Partial<CategoryFilters>) => void;
  onRefresh: () => void;
  isFetching?: boolean;
}

const DATE_OPTIONS: { value: DateRangeFilter; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "24h", label: "Last 24 Hours" },
  { value: "week", label: "Last Week" },
  { value: "all", label: "All Time" },
];

const REGION_OPTIONS: { value: RegionFilter; label: string }[] = [
  { value: "all", label: "All Regions" },
  { value: "india", label: "India" },
  { value: "international", label: "International" },
];

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "trending", label: "Trending" },
];

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 cursor-pointer rounded-full border border-[var(--line)] bg-[var(--bg-raised)] px-3 text-xs font-medium text-[var(--fg-muted)] outline-none transition hover:text-[var(--fg)]"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export function FilterBar({ filters, onChange, onRefresh, isFetching }: FilterBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg-raised)] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1 sm:max-w-xs">
        <Search
          size={15}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fg-subtle)]"
        />
        <input
          value={filters.query}
          onChange={(e) => onChange({ query: e.target.value })}
          placeholder="Search this category…"
          aria-label="Search this category"
          className="h-9 w-full rounded-full border border-[var(--line)] bg-[var(--bg)] pl-9 pr-3 text-sm outline-none placeholder:text-[var(--fg-subtle)] focus:border-[var(--color-accent)]"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ListFilter size={14} className="text-[var(--fg-subtle)]" />
        <Select
          value={filters.dateRange}
          onChange={(v) => onChange({ dateRange: v as DateRangeFilter })}
          options={DATE_OPTIONS}
        />
        <Select
          value={filters.region}
          onChange={(v) => onChange({ region: v as RegionFilter })}
          options={REGION_OPTIONS}
        />
        <Select
          value={filters.sort}
          onChange={(v) => onChange({ sort: v as SortOrder })}
          options={SORT_OPTIONS}
        />
        <Button variant="outline" size="sm" onClick={onRefresh} aria-label="Refresh articles">
          <RotateCw size={14} className={cn(isFetching && "animate-spin")} />
        </Button>
      </div>
    </div>
  );
}
