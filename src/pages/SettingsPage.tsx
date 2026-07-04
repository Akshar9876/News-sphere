import type { ReactNode } from "react";
import { Settings as SettingsIcon, RotateCcw } from "lucide-react";
import { useSettings } from "@/contexts/SettingsContext";
import { useTheme } from "@/contexts/ThemeContext";
import { PROVIDERS } from "@/config/providers";
import { CATEGORIES } from "@/constants/categories";
import { Button } from "@/components/ui/Button";
import type { AppSettings, ThemeMode } from "@/types/news";
import { toast } from "sonner";

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border-b border-[var(--line)] py-4 last:border-none sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {hint && <p className="text-xs text-[var(--fg-subtle)]">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function SelectInput<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="h-10 min-w-[180px] rounded-lg border border-[var(--line)] bg-[var(--bg-raised)] px-3 text-sm outline-none focus:border-[var(--color-accent)]"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors ${
        checked ? "bg-[var(--color-accent)]" : "bg-[var(--line)]"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export function SettingsPage() {
  const { settings, updateSettings, resetSettings } = useSettings();
  const { setTheme } = useTheme();

  function handleUpdate<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    updateSettings({ [key]: value });
    if (key === "defaultTheme") setTheme(value as ThemeMode);
    toast.success("Setting saved");
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display flex items-center gap-2 text-2xl font-bold">
          <SettingsIcon size={22} className="text-[var(--color-accent)]" /> Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">
          Preferences are saved to this device automatically.
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg-raised)] px-5">
        <Field label="News Provider" hint="Switch data source — see .env.example">
          <SelectInput
            value={settings.provider}
            onChange={(v) => handleUpdate("provider", v)}
            options={Object.values(PROVIDERS).map((p) => ({ value: p.id, label: p.label }))}
          />
        </Field>

        <Field label="Refresh Interval" hint="How often background data revalidates">
          <SelectInput
            value={String(settings.refreshIntervalMinutes)}
            onChange={(v) => handleUpdate("refreshIntervalMinutes", Number(v))}
            options={[5, 10, 15, 30, 60].map((n) => ({ value: String(n), label: `${n} minutes` }))}
          />
        </Field>

        <Field label="Default Category" hint="Shown first when you open the app">
          <SelectInput
            value={settings.defaultCategory}
            onChange={(v) => handleUpdate("defaultCategory", v)}
            options={[
              { value: "home", label: "Home" },
              ...CATEGORIES.map((c) => ({ value: c.id, label: c.label })),
            ]}
          />
        </Field>

        <Field label="Default Theme">
          <SelectInput
            value={settings.defaultTheme}
            onChange={(v) => handleUpdate("defaultTheme", v)}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
              { value: "system", label: "System" },
            ]}
          />
        </Field>

        <Field label="Image Quality" hint="Lower quality loads faster on slow connections">
          <SelectInput
            value={settings.imageQuality}
            onChange={(v) => handleUpdate("imageQuality", v)}
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
            ]}
          />
        </Field>

        <Field label="Enable Animations" hint="Card motion, transitions, and micro-interactions">
          <Toggle
            checked={settings.animationsEnabled}
            onChange={(v) => handleUpdate("animationsEnabled", v)}
          />
        </Field>

        <Field label="Compact Mode" hint="Denser layout with smaller cards">
          <Toggle checked={settings.compactMode} onChange={(v) => handleUpdate("compactMode", v)} />
        </Field>

        <Field label="Language" hint="Hindi mode is coming in a future release">
          <SelectInput value="en" onChange={() => {}} options={[{ value: "en", label: "English" }]} />
        </Field>
      </div>

      <Button variant="outline" onClick={resetSettings}>
        <RotateCcw size={15} /> Reset to defaults
      </Button>
    </div>
  );
}
