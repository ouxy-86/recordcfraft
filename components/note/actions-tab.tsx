"use client";

import { useState } from "react";
import { CalendarDays, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { fill, useLocale } from "@/lib/i18n/locale-provider";
import type { ActionItem } from "@/lib/mock-data";

export function ActionsTab({ items }: { items: ActionItem[] }) {
  const { t } = useLocale();
  const [list, setList] = useState(items);
  const [pending, setPending] = useState<string | null>(null);

  const done = list.filter((i) => i.is_completed).length;
  const percent = list.length ? Math.round((done / list.length) * 100) : 0;

  function toggle(id: string) {
    const target = list.find((i) => i.id === id);
    if (!target) return;
    const next = !target.is_completed;

    setList((prev) =>
      prev.map((i) => (i.id === id ? { ...i, is_completed: next } : i)),
    );
    setPending(id);

    // UI demo: PATCH /api/action-items/[id] + rollback bila gagal.
    setTimeout(() => setPending(null), 300);
  }

  if (list.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-[760px] flex-col items-center px-5 py-20 text-center">
        <span className="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
          <CalendarDays className="size-5" />
        </span>
        <p className="mt-3 max-w-[320px] text-sm leading-relaxed text-muted-foreground">
          {t.actions.empty}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[760px] px-5 py-8 sm:px-8">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
          {t.actions.title}
        </h2>
        <p className="tabular text-[12px] text-muted-foreground">
          {fill(t.actions.progressLabel, { done, total: list.length })}
        </p>
      </div>

      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={fill(t.actions.progressLabel, { done, total: list.length })}
        className="mt-2 h-1 w-full overflow-hidden rounded-full bg-border"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      <ul className="mt-4 flex flex-col gap-0.5">
        {list.map((item) => (
          <li key={item.id}>
            <label
              className={cn(
                "group flex min-h-[52px] cursor-pointer items-start gap-3 rounded-md px-3 py-3 transition-colors duration-150 hover:bg-muted/60",
                pending === item.id && "opacity-70",
              )}
            >
              <input
                type="checkbox"
                checked={item.is_completed}
                onChange={() => toggle(item.id)}
                className="mt-0.5 size-[18px] shrink-0 cursor-pointer appearance-none rounded-[4px] border-[1.5px] border-border bg-background transition-colors checked:border-primary checked:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                style={
                  item.is_completed
                    ? {
                        backgroundImage:
                          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E\")",
                        backgroundSize: "12px",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                      }
                    : undefined
                }
              />

              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block text-[14.5px] leading-6 transition-[color,opacity] duration-200",
                    item.is_completed && "text-muted-foreground line-through opacity-60",
                  )}
                >
                  {item.task}
                </span>

                {(item.assignee || item.due_date) && (
                  <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {item.assignee && (
                      <span
                        className="inline-flex items-center gap-1 rounded border border-border bg-background px-1.5 py-0.5 text-[11px] text-muted-foreground"
                        title={`${t.actions.assignee}: ${item.assignee}`}
                      >
                        <User className="size-3" aria-hidden />
                        {item.assignee}
                      </span>
                    )}
                    {item.due_date && (
                      <span
                        className="tabular inline-flex items-center gap-1 rounded border border-border bg-background px-1.5 py-0.5 text-[11px] text-muted-foreground"
                        title={`${t.actions.dueDate}: ${item.due_date}`}
                      >
                        <CalendarDays className="size-3" aria-hidden />
                        {item.due_date}
                      </span>
                    )}
                    <span className={cn("rounded border px-1.5 py-0.5 text-[11px]", item.is_completed ? "border-success/30 bg-success/10 text-success" : "border-processing/30 bg-processing/10 text-processing")}>
                      {item.is_completed ? t.actions.completed : t.actions.pending}
                    </span>
                  </span>
                )}
              </span>
            </label>
          </li>
        ))}
      </ul>

      {done === list.length && (
        <p className="mt-5 text-center text-[12px] font-medium text-success">
          {t.actions.allDone}
        </p>
      )}
    </div>
  );
}
