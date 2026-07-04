import { Github, Radio } from "lucide-react";
import { env } from "@/config/env";
import { PROVIDERS } from "@/config/providers";
import { useSettings } from "@/contexts/SettingsContext";

export function Footer() {
  const { settings } = useSettings();
  const provider = PROVIDERS[settings.provider];

  return (
    <footer className="hairline mt-12 px-4 py-8 text-sm text-[var(--fg-subtle)] sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="flex items-center gap-2">
          <Radio size={15} className="text-[var(--color-accent)]" />
          <span className="font-medium text-[var(--fg-muted)]">
            NewsSphere India · v{env.appVersion}
          </span>
        </div>
        <div className="font-mono flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs">
          <span>Provider: {provider.label}</span>
          <span>Last updated: {new Date().toLocaleTimeString("en-IN")}</span>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 transition hover:text-[var(--fg)]"
          >
            <Github size={13} /> GitHub
          </a>
        </div>
        <p className="text-xs">Made with ❤️ for the Indian news reader.</p>
      </div>
    </footer>
  );
}
