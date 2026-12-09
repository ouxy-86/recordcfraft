"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileAudio, Info, Upload, X } from "lucide-react";
import { Button, Spinner } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { fill, useLocale } from "@/lib/i18n/locale-provider";

const ACCEPTED = [".mp3", ".wav", ".m4a", ".webm", ".ogg"];
const MAX_BYTES = 50 * 1024 * 1024;

type Phase = "idle" | "uploading" | "done" | "error";

type UploadDictionary = ReturnType<typeof useLocale>["t"]["upload"];

function validate(file: File, t: UploadDictionary) {
  const ext = "." + (file.name.split(".").pop() ?? "").toLowerCase();
  if (!ACCEPTED.includes(ext)) {
    return t.unsupportedFormat;
  }
  if (file.size > MAX_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(0);
    return fill(t.fileTooLarge, { size: mb });
  }
  return null;
}

export function UploadView({ name }: { name: string }) {
  const { t } = useLocale();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const uploading = phase === "uploading";

  useEffect(() => {
    if (!uploading) return;
    function guard(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [uploading]);

  useEffect(() => {
    if (!uploading || progress >= 100) return;
    const t = setInterval(() => {
      setProgress((p) => Math.min(100, p + Math.random() * 12 + 4));
    }, 220);
    return () => clearInterval(t);
  }, [uploading, progress]);

  useEffect(() => {
    if (progress < 100 || phase !== "uploading") return;
    // UI demo: unggahan ke Supabase Storage menyusul di fase 3.
    const t = setTimeout(() => {
      setPhase("done");
      router.push("/dashboard/notes/transcribing-customer-interview");
    }, 700);
    return () => clearTimeout(t);
  }, [progress, phase, router]);

  const handleFiles = useCallback((files: FileList | null) => {
    const picked = files?.[0];
    if (!picked) return;
    const problem = validate(picked, t.upload);
    if (problem) {
      setError(problem);
      setPhase("idle");
      setFile(null);
      return;
    }
    setError(null);
    setFile(picked);
    setProgress(0);
    setPhase("uploading");
  }, []);

  function reset() {
    setPhase("idle");
    setFile(null);
    setProgress(0);
    setError(null);
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-[760px] flex-col justify-center px-5 py-10 lg:min-h-dvh lg:px-8">
      <div className="mx-auto w-full max-w-[600px]">
        <div className="mb-6 text-center sm:text-left">
          <h1 className="text-[26px] font-medium leading-tight tracking-[-0.025em] text-ink sm:text-[30px]">
            {fill(t.upload.greeting, { name })}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {t.upload.subtitle}
          </p>
        </div>

        {phase === "idle" || phase === "error" ? (
          <>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleFiles(e.dataTransfer.files);
              }}
              className={cn(
                "relative grid place-items-center rounded-xl border-[1.5px] border-dashed px-6 py-14 text-center transition-colors duration-150",
                dragging
                  ? "border-accent bg-accent-soft"
                  : "border-border bg-sidebar hover:border-accent/50 hover:bg-accent-soft/40",
              )}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".mp3,.wav,.m4a,.webm,.ogg,audio/*"
                className="sr-only"
                onChange={(e) => handleFiles(e.target.files)}
              />
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "grid size-12 place-items-center rounded-full border border-border bg-background transition-transform duration-150",
                    dragging && "scale-[1.04] border-accent/50",
                  )}
                >
                  <Upload className="size-5 text-primary" aria-hidden />
                </span>
                <p className="mt-4 text-[15px] font-medium">
                  {t.upload.dropTitle}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t.upload.or}{" "}
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                  >
                    {t.upload.browseFiles}
                  </button>{" "}
                  {t.upload.fromDevice}
                </p>
                <p className="tabular mt-5 text-[12px] text-muted-foreground">
                  {t.upload.formatsLine}
                </p>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-md border border-danger/25 bg-danger-soft px-3 py-2 text-[13px] text-danger"
              >
                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span>{error}</span>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl border border-border bg-sidebar p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-background">
                <FileAudio className="size-5 text-primary" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file?.name}</p>
                <p className="tabular mt-0.5 text-[12px] text-muted-foreground">
                  {file ? (file.size / (1024 * 1024)).toFixed(1) : "0"}MB ·{" "}
                  {phase === "done" ? t.upload.done : `${Math.round(progress)}%`}
                </p>
              </div>
              <button
                type="button"
                onClick={reset}
                aria-label={t.upload.cancelUpload}
                className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-background hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={t.upload.progressLabel}
              className="mt-4 h-1 w-full overflow-hidden rounded-full bg-border"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                {phase === "done" ? (
                  <>{t.upload.openingNote}</>
                ) : (
                  <>
                    <Spinner className="size-3" /> {t.upload.keepTabOpen}
                  </>
                )}
              </p>
              <Button variant="ghost" size="sm" onClick={reset}>
                {t.common.cancel}
              </Button>
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-[12px] leading-relaxed text-muted-foreground sm:text-left">
          {t.upload.privacyNote}
        </p>
      </div>
    </div>
  );
}
