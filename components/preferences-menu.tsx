"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Check, ChevronDown, Languages, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { fill, useLocale, type Locale } from "@/lib/i18n/locale-provider";

function OptionRow({
  active,
  onSelect,
  children,
}: {
  active: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={active}
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors",
        active
          ? "bg-primary/10 font-medium text-primary"
          : "text-foreground/85 hover:bg-muted",
      )}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {active && <Check className="size-3.5 shrink-0" aria-hidden />}
    </button>
  );
}

export function PreferencesMenu({ placement = "up" }: { placement?: "up" | "down" }) {
  const { locale, setLocale, t } = useLocale();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const dark = mounted && (resolvedTheme ?? theme) === "dark";
  const languageName = locale === "id" ? t.common.indonesian : t.common.english;

  function pickLocale(next: Locale) {
    setLocale(next);
    setOpen(false);
  }

  function pickTheme(next: "light" | "dark") {
    setTheme(next);
    setOpen(false);
  }

  return (
    <div className="relative shrink-0" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t.common.showPreferences}: ${languageName}, ${dark ? t.common.darkMode : t.common.lightMode}`}
        className={cn(
          "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-background hover:text-foreground",
        )}
      >
        <Languages className="size-4 shrink-0" aria-hidden />
        <span className="whitespace-nowrap">
          {locale === "id" ? "ID" : "EN"} · {dark ? t.common.darkShort : t.common.lightShort}
        </span>
        <ChevronDown
          className={cn("size-3.5 shrink-0 transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t.common.preferences}
          className={cn(
            "panel-in absolute z-40 w-52 rounded-lg border border-border bg-surface p-1.5 text-foreground shadow-[0_16px_40px_-18px_rgba(16,48,47,0.45)]",
            placement === "up" ? "bottom-12 left-0" : "right-0 top-12",
          )}
        >
          <p className="px-2 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
            {t.common.language}
          </p>
          <OptionRow active={locale === "id"} onSelect={() => pickLocale("id")}>
            {fill(t.common.indonesian, {})}
          </OptionRow>
          <OptionRow active={locale === "en"} onSelect={() => pickLocale("en")}>
            {t.common.english}
          </OptionRow>

          <div className="my-1.5 border-t border-border" aria-hidden />

          <p className="px-2 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
            {t.common.theme}
          </p>
          <OptionRow active={mounted && !dark} onSelect={() => pickTheme("light")}>
            <span className="flex items-center gap-2">
              <Sun className="size-3.5 text-accent" aria-hidden />
              {t.common.lightMode}
            </span>
          </OptionRow>
          <OptionRow active={mounted && dark} onSelect={() => pickTheme("dark")}>
            <span className="flex items-center gap-2">
              <Moon className="size-3.5 text-accent" aria-hidden />
              {t.common.darkMode}
            </span>
          </OptionRow>
        </div>
      )}
    </div>
  );
}
