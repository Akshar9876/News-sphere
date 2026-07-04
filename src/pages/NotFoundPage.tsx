import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-raised)] text-[var(--fg-subtle)]">
        <Compass size={26} />
      </div>
      <h1 className="font-display text-3xl font-bold">404</h1>
      <p className="max-w-sm text-sm text-[var(--fg-muted)]">
        This story doesn't exist — it may have been moved or never published.
      </p>
      <Link to="/">
        <Button variant="accent">Back to Home</Button>
      </Link>
    </div>
  );
}
