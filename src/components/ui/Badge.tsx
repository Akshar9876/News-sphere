import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: "default" | "accent" | "signal" | "teal";
}

const TONE_MAP: Record<NonNullable<BadgeProps["tone"]>, string> = {
  default: "bg-[var(--bg-raised)] text-[var(--fg-muted)] border-[var(--line)]",
  accent: "bg-[var(--color-accent)]/15 text-[var(--color-accent)] border-[var(--color-accent)]/30",
  signal: "bg-[var(--color-signal)]/12 text-[var(--color-signal)] border-[var(--color-signal)]/30",
  teal: "bg-[var(--color-teal)]/12 text-[var(--color-teal)] border-[var(--color-teal)]/30",
};

export function Badge({ tone = "default", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide",
        TONE_MAP[tone],
        className,
      )}
      {...props}
    />
  );
}
