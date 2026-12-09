"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Search, X } from "lucide-react";
import { cn, formatTime, speakerStyle } from "@/lib/utils";
import { fill, useLocale } from "@/lib/i18n/locale-provider";
import { usePlayer } from "@/components/note/player";
import type { TranscriptLine } from "@/lib/mock-data";

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const q = query.trim();
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={i}>{part}</mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function TranscriptTab({ lines }: { lines: TranscriptLine[] }) {
  const { t } = useLocale();
  const { current, playing, seek } = usePlayer();
  const [query, setQuery] = useState("");
  const [hit, setHit] = useState(0);
  const refs = useRef<Array<HTMLDivElement | null>>([]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [] as number[];
    return lines.reduce<number[]>((acc, line, i) => {
      if (line.text.toLowerCase().includes(q)) acc.push(i);
      return acc;
    }, []);
  }, [lines, query]);

  useEffect(() => setHit(0), [query]);

  function goTo(index: number) {
    if (matches.length === 0) return;
    const next = ((index % matches.length) + matches.length) % matches.length;
    setHit(next);
    refs.current[matches[next]]?.scrollIntoView({
      block: "center",
      behavior: "smooth",
    });
  }

  const activeIndex = lines.findIndex(
    (line) => current >= line.start && current < line.end,
  );

  return (
    <div className="mx-auto w-full max-w-[820px] px-5 py-6 sm:px-8">
      <div className="relative z-10 -mx-1 bg-background px-1 pb-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.transcript.searchPlaceholder}
              aria-label={t.transcript.searchTranscript}
              className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-8 text-[13px] placeholder:text-muted-foreground/70"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t.transcript.clearSearch}
                className="absolute right-2 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:bg-muted"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {query && (
            <div className="flex shrink-0 items-center gap-1">
              <span className="tabular text-[12px] text-muted-foreground">
                {matches.length === 0 ? 0 : hit + 1} / {matches.length}
              </span>
              <button
                type="button"
                onClick={() => goTo(hit - 1)}
                disabled={matches.length === 0}
                aria-label={t.transcript.previousResult}
                className="grid size-7 place-items-center rounded border border-border text-muted-foreground hover:bg-muted disabled:opacity-40"
              >
                <ChevronUp className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => goTo(hit + 1)}
                disabled={matches.length === 0}
                aria-label={t.transcript.nextResult}
                className="grid size-7 place-items-center rounded border border-border text-muted-foreground hover:bg-muted disabled:opacity-40"
              >
                <ChevronDown className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {query && matches.length === 0 && (
        <div className="mt-6 rounded-lg border border-border bg-sidebar/60 px-4 py-6 text-center">
          <p className="text-sm font-medium">{t.transcript.noResultsFound}</p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {fill(t.transcript.noResultsFor, { query })}
          </p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {t.transcript.noResultsHint}
          </p>
        </div>
      )}

      <ol className="mt-2 flex flex-col">
        {lines.map((line, i) => {
          const style = speakerStyle(line.speaker);
          const active = i === activeIndex && (playing || current > 0);
          return (
            <li key={i}>
              <div
                ref={(el) => {
                  refs.current[i] = el;
                }}
                className={cn(
                  "group flex gap-3 rounded-md border-l-2 py-3 pl-3 pr-2 transition-colors duration-150",
                  active
                    ? "border-accent bg-accent-soft/60"
                    : "border-transparent hover:bg-muted/60",
                )}
              >
                <div className="flex w-[92px] shrink-0 flex-col items-start gap-1">
                  <span
                    className="max-w-full truncate rounded px-1.5 py-0.5 text-[11px] font-semibold"
                    style={{ background: style.bg, color: style.fg }}
                  >
                    {line.speaker}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      seek(line.start);
                    }}
                    className="tabular rounded px-1 text-[11px] text-muted-foreground underline-offset-2 hover:text-primary hover:underline"
                    aria-label={fill(t.transcript.playFrom, { time: formatTime(line.start) })}
                  >
                    {formatTime(line.start)}
                  </button>
                </div>

                <p className="text-[14.5px] leading-7 text-foreground/90">
                  <Highlight text={line.text} query={query} />
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {lines.length === 0 && (
        <p className="mt-8 text-center text-sm text-muted-foreground">
          {t.transcript.unavailable}
        </p>
      )}
    </div>
  );
}
