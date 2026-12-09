"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Check, Trash2 } from "lucide-react";
import { Button, Spinner } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { Note, NoteStatus } from "@/lib/mock-data";

const ORDER: NoteStatus[] = ["uploading", "transcribing", "analyzing", "completed"];

export function ProcessingView({ note }: { note: Note }) {
  const { t, formatRelative, formatDuration } = useLocale();
  const router = useRouter();
  const [status, setStatus] = useState<NoteStatus>(note.status);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (!retrying) return;
    const t = setTimeout(() => setStatus("analyzing"), 1200);
    return () => clearTimeout(t);
  }, [retrying]);

  const currentIndex = ORDER.indexOf(status);
  const failed = status === "failed";

  const steps = [
    { key: "uploading" as const, title: t.processing.uploadingAudio, hint: t.processing.uploadingHint },
    { key: "transcribing" as const, title: t.processing.transcribingSpeech, hint: t.processing.transcribingHint },
    { key: "analyzing" as const, title: t.processing.analyzingMeeting, hint: t.processing.analyzingHint },
    { key: "generating" as const, title: t.processing.generatingSummary, hint: t.processing.analyzingHint },
  ];

  function retry() {
    setRetrying(true);
    setStatus("uploading");
    // UI demo: panggilan POST /api/notes/[id]/retry menyusul.
    setTimeout(() => router.push("/dashboard/notes/weekly-product-sync"), 3200);
  }

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col lg:min-h-dvh">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <h1 className="truncate text-[17px] font-semibold leading-tight tracking-[-0.01em]">
            {note.title}
          </h1>
          <p className="tabular mt-0.5 text-[12px] text-muted-foreground">
            {formatRelative(note.created_at)}
            {note.duration_seconds > 0 && ` · ${formatDuration(note.duration_seconds)}`}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-medium",
            failed
              ? "border-danger/30 bg-danger/10 text-danger"
              : "border-processing/30 bg-processing/10 text-[#b45309] dark:text-processing",
          )}
        >
          {failed ? (
            <>
              <AlertTriangle className="size-3" /> {t.processing.failed}
            </>
          ) : (
            <>
              <span className="pulse-dot size-1.5 rounded-full bg-processing" /> {t.processing.processing}
            </>
          )}
        </span>
      </div>

      <div className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-[440px]">
          {failed ? (
            <div className="rounded-xl border border-border bg-surface p-6 text-center shadow-soft">
              <span className="mx-auto grid size-10 place-items-center rounded-full bg-danger/10 text-danger">
                <AlertTriangle className="size-5" />
              </span>
              <h2 className="mt-3 text-[17px] font-semibold">{t.processing.processingFailed}</h2>
              <p className="mx-auto mt-1.5 max-w-[320px] text-sm leading-relaxed text-muted-foreground">
                {note.error_message ?? t.processing.failedFallback}
              </p>
              <div className="mt-5 flex items-center justify-center gap-2">
                <Button onClick={retry} disabled={retrying}>
                  {retrying ? (
                    <>
                      <Spinner /> {t.processing.retrying}
                    </>
                  ) : (
                    t.processing.tryAgain
                  )}
                </Button>
                <Button variant="secondary" className="gap-2 text-danger">
                  <Trash2 className="size-4" aria-hidden /> {t.common.delete}
                </Button>
              </div>
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="size-3.5" /> {t.common.backToDashboard}
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-surface p-6 shadow-soft">
              <h2 className="text-[15px] font-semibold">{t.processing.processingTitle}</h2>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {t.processing.processingHint}
              </p>

              <ol className="mt-6">
                {steps.map((step, i) => {
                  const done = currentIndex > i;
                  const active = currentIndex === i;
                  return (
                    <li key={step.key} className="relative flex gap-3 pb-6 last:pb-0">
                      {i < steps.length - 1 && (
                        <span
                          aria-hidden
                          className={cn(
                            "absolute left-[11px] top-6 h-[calc(100%-1.5rem)] w-[2px]",
                            done ? "bg-primary/50" : "bg-border",
                          )}
                        />
                      )}
                      <span
                        className={cn(
                          "relative z-10 mt-0.5 grid size-[22px] shrink-0 place-items-center rounded-full border-2 bg-background transition-colors",
                          done && "border-primary bg-primary text-primary-foreground",
                          active && "border-primary ring-pulse",
                          !done && !active && "border-border",
                        )}
                      >
                        {done ? (
                          <Check className="size-3" strokeWidth={3} />
                        ) : active ? (
                          <span className="pulse-dot size-2 rounded-full bg-primary" />
                        ) : (
                          <span className="size-1.5 rounded-full bg-border" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "text-[13px] leading-5",
                            active ? "font-semibold" : done ? "font-medium" : "text-muted-foreground",
                          )}
                        >
                          {step.title}
                        </p>
                        <p className="text-[12px] text-muted-foreground">
                          {active ? step.hint : done ? t.processing.done : t.processing.waiting}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <p className="mt-6 border-t border-border pt-4 text-[12px] leading-relaxed text-muted-foreground">
                {t.processing.closeTabHint}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
