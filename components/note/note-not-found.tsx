"use client";

import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-provider";

export function NoteNotFound() {
  const { t } = useLocale();
  return (
    <div className="grid min-h-[calc(100dvh-3.5rem)] place-items-center px-5 lg:min-h-dvh">
      <div className="max-w-[360px] text-center">
        <span className="mx-auto grid size-11 place-items-center rounded-full bg-muted text-muted-foreground">
          <FileQuestion className="size-5" />
        </span>
        <h1 className="mt-3 text-[17px] font-semibold">{t.workspace.noteNotFound}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t.workspace.noteNotFoundHint}</p>
        <Link
          href="/dashboard"
          className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" /> {t.common.backToDashboard}
        </Link>
      </div>
    </div>
  );
}
