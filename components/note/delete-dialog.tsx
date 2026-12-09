"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Spinner } from "@/components/ui/button";
import { fill, useLocale } from "@/lib/i18n/locale-provider";

export function DeleteDialog({
  open,
  title,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { t } = useLocale();
  const ref = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) setDeleting(false);
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onCancel();
      }}
      aria-labelledby="delete-title"
      className="panel-in m-auto w-[calc(100%-2rem)] max-w-[440px] rounded-xl border border-border bg-surface p-0 text-foreground shadow-[0_30px_60px_-30px_rgba(16,48,47,0.5)] backdrop:bg-[#10231f]/45"
    >
      <div className="p-5">
        <h2 id="delete-title" className="text-[16px] font-semibold">
          {t.deleteDialog.title}
        </h2>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
          {fill(t.deleteDialog.message, { title })}
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel} disabled={deleting}>
            {t.common.cancel}
          </Button>
          <Button
            variant="danger"
            disabled={deleting}
            onClick={() => {
              setDeleting(true);
              // UI demo: DELETE /api/notes/[id] menyusul.
              setTimeout(onConfirm, 500);
            }}
          >
            {deleting ? (
              <>
                <Spinner /> {t.common.deleting}
              </>
            ) : (
              t.common.delete
            )}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
