"use client";

import { AlertTriangle, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { NoteStatus } from "@/lib/mock-data";

export function StatusDot({ className }: { className?: string }) {
  return (
    <span
      className={cn("pulse-dot inline-block size-1.5 rounded-full bg-processing", className)}
    />
  );
}

export function StatusBadge({
  status,
  compact = false,
}: {
  status: NoteStatus;
  compact?: boolean;
}) {
  const { t } = useLocale();
  if (status === "completed") return null;

  const processing =
    status === "uploading" || status === "transcribing" || status === "analyzing";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-1.5 py-0.5 text-[11px] font-medium leading-none",
        processing
          ? "border-processing/30 bg-processing/10 text-[#b45309] dark:text-processing"
          : "border-danger/30 bg-danger/10 text-danger",
      )}
      title={
        compact ? (processing ? t.status.processing : t.status.failed) : undefined
      }
    >
      {processing ? (
        <>
          <StatusDot />
          <span>{compact ? t.status.processingCompact : t.status.processing}</span>
        </>
      ) : (
        <>
          <AlertTriangle className="size-3" aria-hidden />
          <span>{t.status.failed}</span>
        </>
      )}
    </span>
  );
}

export function CompletedMark({ className }: { className?: string }) {
  const { t } = useLocale();
  return (
    <Check
      aria-label={t.status.completed}
      className={cn("size-3.5 text-success", className)}
      strokeWidth={3}
    />
  );
}
