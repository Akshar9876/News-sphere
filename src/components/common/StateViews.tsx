import type { ReactNode } from "react";
import { Inbox, WifiOff, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function EmptyState({
  title = "Nothing here yet",
  description = "Check back soon — new stories are being fetched continuously.",
  icon,
}: {
  title?: string;
  description?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--line)] px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-raised)] text-[var(--fg-subtle)]">
        {icon ?? <Inbox size={22} />}
      </div>
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      <p className="max-w-sm text-sm text-[var(--fg-muted)]">{description}</p>
    </div>
  );
}

export function ErrorStateView({
  message = "We couldn't reach this news source.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--color-signal)]/25 bg-[var(--color-signal)]/5 px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-signal)]/12 text-[var(--color-signal)]">
        <WifiOff size={22} />
      </div>
      <h3 className="font-display text-lg font-semibold">Couldn't load stories</h3>
      <p className="max-w-sm text-sm text-[var(--fg-muted)]">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-1">
          <RotateCw size={14} /> Try again
        </Button>
      )}
    </div>
  );
}
