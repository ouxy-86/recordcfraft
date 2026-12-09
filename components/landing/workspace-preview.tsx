"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AudioLines,
  CalendarDays,
  Check,
  ListChecks,
  Pause,
  Play,
  Search,
  Sparkles,
  User,
} from "lucide-react";

const TABS = [
  { key: "summary", label: "Summary" },
  { key: "transcript", label: "Transcript" },
  { key: "mindmap", label: "Mind Map" },
  { key: "actions", label: "Action Items" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const NOTES = [
  { title: "Weekly product sync", meta: "2 hours ago · 34 min", active: true },
  { title: "Design review — sidebar", meta: "Yesterday · 19 min" },
  { title: "Customer interview", meta: "Today · 29 min", badge: "Proses" },
  { title: "Q4 planning", meta: "6 days ago · 1h 13m" },
];

const TRANSCRIPT = [
  {
    speaker: "Speaker A",
    time: "02:14",
    text: "We start with release status. Audio on the weekly recording cuts out in the first ten minutes.",
  },
  {
    speaker: "Speaker B",
    time: "02:41",
    text: "Then the transcript we use for decision notes is incomplete. I will test on mobile tomorrow.",
  },
  {
    speaker: "Speaker C",
    time: "03:58",
    text: "I would rather move the release two weeks than ship an onboarding flow QA has not finished.",
  },
  {
    speaker: "Speaker A",
    time: "04:32",
    text: "Agreed. Release moves to December 20, design freeze on Friday.",
  },
];

const ACTIONS = [
  { id: 1, task: "Test recording quality on Android and iPhone", owner: "Budi", due: "Dec 11", done: true },
  { id: 2, task: "Prepare changelog for the December 20 release", owner: "Sari", due: "Dec 18", done: false },
  { id: 3, task: "Send open-source cost comparison to finance", owner: "Budi", due: null, done: false },
];

function Sidebar() {
  return (
    <aside className="hidden w-[186px] shrink-0 flex-col border-r border-border bg-sidebar p-3 md:flex">
      <div className="flex items-center gap-1.5 px-1 pb-3 text-[11.5px] font-semibold">
        <span className="grid size-5 place-items-center rounded-[5px] bg-primary text-primary-foreground">
          <AudioLines className="size-3" aria-hidden />
        </span>
        recordcfraft
      </div>
      <div className="mt-1 flex h-7 items-center justify-center rounded-md bg-primary text-[11px] font-medium text-primary-foreground">
        + New note
      </div>
      <p className="mt-4 px-1 pb-1 text-[9.5px] uppercase tracking-[0.08em] text-muted-foreground">
        Notes
      </p>
      <ul className="space-y-0.5">
        {NOTES.map((n) => (
          <li
            key={n.title}
            className={
              n.active
                ? "rounded-md border border-border bg-surface px-2 py-1.5 shadow-[0_1px_2px_rgba(22,60,58,0.06)]"
                : "rounded-md px-2 py-1.5"
            }
          >
            <div className="flex items-center gap-1">
              <span className="truncate text-[11px] font-medium">{n.title}</span>
              {n.badge && (
                <span className="ml-auto shrink-0 rounded-full border border-processing/30 bg-processing/10 px-1 text-[8.5px] text-processing">
                  {n.badge}
                </span>
              )}
            </div>
            <span className="tabular block text-[9.5px] text-muted-foreground">{n.meta}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center gap-1.5 border-t border-border pt-2">
        <span className="grid size-5 place-items-center rounded-full bg-primary/10 text-[8.5px] font-semibold uppercase text-primary">
          AN
        </span>
        <span className="truncate text-[9.5px] text-muted-foreground">andi@studio.id</span>
      </div>
    </aside>
  );
}

function Summary() {
  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-accent/25 bg-accent-soft/70 p-3">
        <p className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.07em] text-accent">
          <Sparkles className="size-3" aria-hidden /> Executive overview
        </p>
        <p className="mt-1.5 text-[11.5px] leading-[1.65] text-ink">
          The team moves the Q4 release to December 20 so QA can finish testing the new
          onboarding flow. Priorities shift from new features to stability, and the tools
          licence budget is capped at 12 percent.
        </p>
      </div>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.07em] text-muted-foreground">
          Key discussion points
        </p>
        <ul className="mt-1.5 space-y-1">
          {[
            "Weekly recordings cut out in the first ten minutes, so transcripts are incomplete.",
            "Two usability rounds finished with eight participants and no blockers.",
            "Analytics licences rise 18 percent unless two internal dashboards move.",
          ].map((p) => (
            <li key={p} className="flex gap-1.5 text-[11px] leading-[1.6]">
              <span aria-hidden className="mt-[6px] size-1 shrink-0 rounded-full bg-accent" />
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-lg border border-border p-2.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.07em] text-muted-foreground">
          Decisions
        </p>
        <ul className="mt-1 space-y-0.5">
          {["Release moves to December 20.", "Design freeze on Friday."].map((d) => (
            <li key={d} className="flex items-center gap-1.5 text-[11px]">
              <Check className="size-3 text-success" strokeWidth={3} aria-hidden />
              {d}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Transcript() {
  return (
    <div>
      <div className="flex h-7 items-center gap-1.5 rounded-md border border-border px-2 text-[10px] text-muted-foreground">
        <Search className="size-3" aria-hidden />
        Search the transcript…
      </div>
      <ul className="mt-2 space-y-1">
        {TRANSCRIPT.map((line, i) => (
          <li
            key={line.time}
            className={
              i === 1
                ? "rounded-md border-l-2 border-accent bg-accent-soft/50 px-2 py-1.5"
                : "rounded-md border-l-2 border-transparent px-2 py-1.5"
            }
          >
            <div className="flex items-center gap-1.5">
              <span className="rounded bg-primary/10 px-1 py-px text-[8.5px] font-semibold text-primary">
                {line.speaker}
              </span>
              <span className="tabular text-[9px] text-muted-foreground">{line.time}</span>
            </div>
            <p className="mt-0.5 text-[11px] leading-[1.55] text-ink/90">{line.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MindMap() {
  const branch = (label: string, children: string[]) => (
    <div key={label} className="flex items-center">
      <div className="rounded-md border border-border bg-surface px-2 py-1 text-[10px]">
        {label}
      </div>
      <div className="relative ml-4 flex flex-col gap-1">
        <span aria-hidden className="absolute -left-4 top-1/2 h-px w-4 bg-border" />
        <span
          aria-hidden
          className="absolute left-0 top-[9px] bottom-[9px] w-px bg-border"
        />
        {children.map((c) => (
          <div key={c} className="relative flex items-center">
            <span aria-hidden className="absolute -left-4 top-1/2 h-px w-4 bg-border" />
            <div className="rounded border border-border bg-surface px-1.5 py-0.5 text-[9.5px] text-muted-foreground">
              {c}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-border bg-sidebar/40 p-3">
      <div className="flex items-center">
        <div className="rounded-md border border-accent/30 bg-accent-soft px-2.5 py-1.5 text-[10.5px] font-semibold text-ink">
          Q4 release
        </div>
        <div className="relative ml-4 flex flex-col gap-2">
          <span aria-hidden className="absolute -left-4 top-1/2 h-px w-4 bg-border" />
          <span aria-hidden className="absolute left-0 top-[14px] bottom-[14px] w-px bg-border" />
          {branch("Timeline", ["December 20", "Design freeze"])}
          {branch("Budget", ["12% cap", "Open source"])}
          {branch("Recordings", ["Mobile test"])}
        </div>
      </div>
    </div>
  );
}

function Actions() {
  const [rows, setRows] = useState(ACTIONS);
  const done = rows.filter((r) => r.done).length;
  const percent = Math.round((done / rows.length) * 100);

  return (
    <div>
      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
        <span className="font-semibold uppercase tracking-[0.07em]">Action items</span>
        <span className="tabular">
          {done} of {rows.length} completed
        </span>
      </div>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-border">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <ul className="mt-2 space-y-0.5">
        {rows.map((row) => (
          <li key={row.id}>
            <label className="flex cursor-pointer items-start gap-2 rounded-md px-1.5 py-1.5 transition-colors hover:bg-muted/60">
              <input
                type="checkbox"
                checked={row.done}
                onChange={() =>
                  setRows((prev) =>
                    prev.map((r) => (r.id === row.id ? { ...r, done: !r.done } : r)),
                  )
                }
                aria-label={row.task}
                className="mt-0.5 size-3.5 shrink-0 appearance-none rounded-[3px] border-[1.5px] border-border bg-surface checked:border-primary checked:bg-primary"
                style={
                  row.done
                    ? {
                        backgroundImage:
                          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23f5f3eb' stroke-width='4' stroke-linecap='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E\")",
                        backgroundSize: "9px",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                      }
                    : undefined
                }
              />
              <span className="min-w-0 flex-1">
                <span
                  className={
                    row.done
                      ? "block text-[11px] leading-[1.5] text-muted-foreground line-through"
                      : "block text-[11px] leading-[1.5]"
                  }
                >
                  {row.task}
                </span>
                <span className="mt-1 flex gap-1">
                  {row.owner && (
                    <span className="inline-flex items-center gap-0.5 rounded border border-border px-1 py-px text-[9px] text-muted-foreground">
                      <User className="size-2.5" aria-hidden /> {row.owner}
                    </span>
                  )}
                  {row.due && (
                    <span className="tabular inline-flex items-center gap-0.5 rounded border border-border px-1 py-px text-[9px] text-muted-foreground">
                      <CalendarDays className="size-2.5" aria-hidden /> {row.due}
                    </span>
                  )}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function WorkspacePreview({ className }: { className?: string }) {
  const [tab, setTab] = useState<TabKey>("summary");

  return (
    <div
      className={`overflow-hidden rounded-[14px] border border-border bg-surface text-foreground shadow-[0_30px_70px_-50px_rgba(22,60,58,0.55)] ${className ?? ""}`}
    >
      <div className="flex h-full">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold leading-tight">
                Weekly product sync
              </p>
              <p className="tabular text-[9.5px] text-muted-foreground">
                Dec 9, 2026 · 34 min · 4 open items
              </p>
            </div>
            <span className="tabular inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-1.5 py-0.5 text-[9px] text-success">
              <span className="size-1 rounded-full bg-success" /> Ready
            </span>
          </div>

          <div className="flex items-center gap-3 border-b border-border px-3.5">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                aria-pressed={tab === t.key}
                className={
                  tab === t.key
                    ? "relative py-2 text-[10.5px] font-semibold text-primary"
                    : "relative py-2 text-[10.5px] text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                {t.label}
                {t.key === "actions" && (
                  <span className="tabular ml-1 rounded bg-accent/15 px-1 text-[8.5px] text-accent">
                    2
                  </span>
                )}
                {tab === t.key && (
                  <span className="absolute inset-x-0 -bottom-px h-[1.5px] bg-accent" />
                )}
              </button>
            ))}
          </div>

          <div className="relative min-h-0 flex-1 overflow-hidden px-3.5 py-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="h-full"
              >
                {tab === "summary" && <Summary />}
                {tab === "transcript" && <Transcript />}
                {tab === "mindmap" && <MindMap />}
                {tab === "actions" && <Actions />}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2 border-t border-border px-3.5 py-2">
            <span className="grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
              <Play className="ml-px size-2.5" fill="currentColor" aria-hidden />
            </span>
            <span className="tabular text-[9px] text-muted-foreground">12:04</span>
            <div className="relative h-[3px] flex-1 rounded-full bg-border">
              <div className="absolute inset-y-0 left-0 w-[36%] rounded-full bg-primary" />
              <span className="absolute left-[36%] top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border bg-surface" />
            </div>
            <span className="tabular text-[9px] text-muted-foreground">34:12</span>
            <div className="hidden items-center gap-0.5 sm:flex">
              {["1x", "1.25x", "1.5x", "2x"].map((s) => (
                <span
                  key={s}
                  className={
                    s === "1x"
                      ? "tabular rounded bg-primary/10 px-1 text-[8.5px] font-semibold text-primary"
                      : "tabular px-1 text-[8.5px] text-muted-foreground"
                  }
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Small floating card used beside the device. */
export function FloatCard({
  label,
  title,
  meta,
  icon,
}: {
  label: string;
  title: string;
  meta: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="w-[214px] rounded-xl border border-white/10 bg-deep p-3 text-deep-ink shadow-[0_24px_50px_-24px_rgba(0,0,0,0.5)]">
      <div className="flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.08em] text-deep-muted">
        {icon}
        {label}
      </div>
      <p className="mt-1.5 text-[12px] font-medium leading-snug">{title}</p>
      <p className="tabular mt-0.5 text-[10px] text-deep-muted">{meta}</p>
    </div>
  );
}

export function DeviceFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[22px] bg-gradient-to-b from-[#1b2422] to-[#0a1413] p-[9px] shadow-[0_1px_0_rgba(255,255,255,0.08)_inset,0_60px_120px_-60px_rgba(16,48,47,0.75),0_24px_48px_-36px_rgba(16,48,47,0.6)]">
      <div className="overflow-hidden rounded-[14px] bg-surface">{children}</div>
    </div>
  );
}

export { Pause, ListChecks };
