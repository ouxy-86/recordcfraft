"use client";

import { useState } from "react";
import { Check, Copy, Gavel, Sparkles } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { Note } from "@/lib/mock-data";

export function SummaryTab({
  note,
  summary,
}: {
  note: Note;
  summary: NonNullable<Note["summary"]>;
}) {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);

  async function copy() {
    const md = [
      `# ${note.title}`,
      "",
      "## " + t.summary.executiveOverview,
      summary.overview,
      "",
      "## " + t.summary.keyDiscussionPoints,
      ...summary.key_points.map((p) => `- ${p}`),
      ...(summary.decisions.length
        ? ["", "## " + t.summary.decisions, ...summary.decisions.map((d) => `- ${d}`)]
        : []),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[760px] px-5 py-8 sm:px-8">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
          {t.summary.title}
        </h2>
        <button
          type="button"
          onClick={copy}
          aria-live="polite"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-[12px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-success" strokeWidth={3} /> {t.summary.copied}
            </>
          ) : (
            <>
              <Copy className="size-3.5" /> {t.summary.copySummary}
            </>
          )}
        </button>
      </div>

      <section className="rounded-lg border border-accent/25 bg-accent-soft/70 p-4 sm:p-5">
        <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-accent">
          <Sparkles className="size-3.5" aria-hidden />
          {t.summary.executiveOverview}
        </h3>
        <p className="mt-2 text-[15px] leading-7 text-foreground/90">
          {summary.overview}
        </p>
      </section>

      <section className="mt-8">
        <h3 className="text-[15px] font-semibold">{t.summary.keyDiscussionPoints}</h3>
        <ul className="mt-3 flex flex-col gap-2.5">
          {summary.key_points.map((point, i) => (
            <li key={i} className="flex gap-3">
              <span
                aria-hidden
                className="mt-[9px] size-1.5 shrink-0 rounded-full bg-accent"
              />
              <span className="text-[15px] leading-7 text-foreground/90">{point}</span>
            </li>
          ))}
        </ul>
        {summary.key_points.length === 0 && (
          <p className="mt-2 text-sm text-muted-foreground">
            {t.summary.noKeyPoints}
          </p>
        )}
      </section>

      {summary.decisions.length > 0 && (
        <section className="mt-8">
          <h3 className="flex items-center gap-1.5 text-[15px] font-semibold">
            <Gavel className="size-4 text-muted-foreground" aria-hidden />
            {t.summary.decisions}
          </h3>
          <ul className="mt-3 flex flex-col gap-2 rounded-lg border border-border bg-sidebar/60 p-3">
            {summary.decisions.map((decision, i) => (
              <li key={i} className="flex gap-2.5">
                <Check
                  className="mt-[7px] size-3.5 shrink-0 text-success"
                  strokeWidth={3}
                  aria-hidden
                />
                <span className="text-[14px] leading-6">{decision}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
