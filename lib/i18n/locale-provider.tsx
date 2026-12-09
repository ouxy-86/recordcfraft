"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { en } from "./en";
import { id, type Dictionary } from "./id";

export type Locale = "id" | "en";

export const LOCALE_STORAGE_KEY = "rc-locale";
export const LOCALE_COOKIE = "rc_locale";

const dictionaries: Record<Locale, Dictionary> = { id, en };

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Dictionary;
  formatDate: (value: string | Date, options?: Intl.DateTimeFormatOptions) => string;
  formatRelative: (iso: string) => string;
  formatDuration: (seconds?: number | null) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

function readStoredLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored === "en" || stored === "id") return stored;
    return "id";
  } catch {
    return "id";
  }
}

/** Replace "{name}" placeholders. */
export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? `{${key}}`),
  );
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("id");

  useEffect(() => {
    setLocaleState(readStoredLocale());
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale === "en" ? "en" : "id-ID";
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {}
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    document.documentElement.lang = next === "en" ? "en" : "id-ID";
  }, []);

  const value = useMemo<LocaleContextValue>(() => {
    const t = dictionaries[locale];
    const intlLocale = locale === "en" ? "en-US" : "id-ID";

    const formatDate = (input: string | Date, options?: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(intlLocale, options).format(
        typeof input === "string" ? new Date(input) : input,
      );

    const formatRelative = (iso: string) => {
      const date = new Date(iso);
      const diff = Date.now() - date.getTime();
      const minutes = Math.round(diff / 60000);
      if (minutes < 1) return t.dates.justNow;
      if (minutes < 60) {
        return new Intl.RelativeTimeFormat(intlLocale, { numeric: "auto" }).format(
          -minutes,
          "minute",
        );
      }
      const hours = Math.round(minutes / 60);
      if (hours < 24) {
        return new Intl.RelativeTimeFormat(intlLocale, { numeric: "auto" }).format(
          -hours,
          "hour",
        );
      }
      const days = Math.round(hours / 24);
      if (days === 1) {
        return new Intl.RelativeTimeFormat(intlLocale, { numeric: "auto" }).format(
          -1,
          "day",
        );
      }
      if (days < 7) {
        return new Intl.RelativeTimeFormat(intlLocale, { numeric: "auto" }).format(
          -days,
          "day",
        );
      }
      return formatDate(date, { day: "numeric", month: "short", year: "numeric" });
    };

    const formatDuration = (seconds?: number | null) => {
      if (!seconds) return "—";
      const m = Math.floor(seconds / 60);
      const h = Math.floor(m / 60);
      if (h > 0) return fill(t.duration.hoursMinutes, { hours: h, minutes: m % 60 });
      return fill(t.duration.minutes, { minutes: m });
    };

    return { locale, setLocale, t, formatDate, formatRelative, formatDuration };
  }, [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside LocaleProvider");
  return ctx;
}

export function useTranslation() {
  return useLocale();
}
