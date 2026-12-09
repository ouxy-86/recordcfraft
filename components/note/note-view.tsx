"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ListChecks,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { fill, useLocale } from "@/lib/i18n/locale-provider";
import type { Note } from "@/lib/mock-data";
import { PlayerProvider, AudioBar } from "@/components/note/player";
import { SummaryTab } from "@/components/note/summary-tab";
import { TranscriptTab } from "@/components/note/transcript-tab";
import { MindMapTab } from "@/components/note/mindmap-tab";
import { ActionsTab } from "@/components/note/actions-tab";
import { DeleteDialog } from "@/components/note/delete-dialog";

type TabKey = "summary" | "transcript" | "mindmap" | "actions";

export function NoteView({ note }: { note: Note }) {
  const { t, formatRelative, formatDuration } = useLocale();
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("summary");
  const [title, setTitle] = useState(note.title);
  const [draft, setDraft] = useState(note.title);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const openActions = note.action_items.filter((i) => !i.is_completed).length;

  const tabs: Array<{ key: TabKey; label: string; badge?: number }> = [
    { key: "summary", label: t.workspace.summary },
    { key: "transcript", label: t.workspace.transcript },
    { key: "mindmap", label: t.workspace.mindMap },
    { key: "actions", label: t.workspace.actionItems, badge: openActions },
  ];

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (editing) titleRef.current?.focus();
    if (editing) titleRef.current?.select();
  }, [editing]);

  function commitTitle() {
    const next = draft.trim();
    setEditing(false);
    if (!next || next === title) {
      setDraft(title);
      return;
    }
    setTitle(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
    // UI demo: PATCH /api/notes/[id] menyusul.
  }

  function onTabKey(e: React.KeyboardEvent, index: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next =
      e.key === "ArrowRight"
        ? (index + 1) % tabs.length
        : (index - 1 + tabs.length) % tabs.length;
    setTab(tabs[next].key);
    tabRefs.current[next]?.focus();
  }

  return (
    <PlayerProvider duration={note.duration_seconds || 0}>
      <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col lg:min-h-dvh">
        <div className="sticky top-14 z-20 border-b border-border bg-background/95 backdrop-blur lg:top-0">
          <div className="flex items-start gap-3 px-4 pt-3 sm:px-6">
            <div className="min-w-0 flex-1">
              {editing ? (
                <input
                  ref={titleRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={commitTitle}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      commitTitle();
                    }
                    if (e.key === "Escape") {
                      setDraft(title);
                      setEditing(false);
                    }
                  }}
                  aria-label={t.workspace.noteTitle}
                  className="w-full rounded border border-border bg-background px-1.5 py-1 text-[17px] font-semibold tracking-[-0.01em] outline-none sm:text-[19px]"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDraft(title);
                    setEditing(true);
                  }}
                  className="group flex max-w-full items-center gap-2 rounded px-1 py-1 text-left"
                  title={t.workspace.clickToRename}
                >
                  <span className="truncate text-[17px] font-semibold tracking-[-0.01em] sm:text-[19px]">
                    {title}
                  </span>
                  <Pencil className="size-3.5 shrink-0 text-muted-foreground/60 opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              )}

              <p
                suppressHydrationWarning
                className="tabular mt-0.5 flex flex-wrap items-center gap-x-1.5 px-1 text-[12px] text-muted-foreground"
              >
                <span className="whitespace-nowrap">{formatRelative(note.created_at)}</span>
                {note.duration_seconds > 0 && (
                  <>
                    <span aria-hidden className="text-border">
                      ·
                    </span>
                    <span className="whitespace-nowrap">
                      {formatDuration(note.duration_seconds)}
                    </span>
                  </>
                )}
                {openActions > 0 && (
                  <>
                    <span aria-hidden className="hidden text-border sm:inline">
                      ·
                    </span>
                    <span className="hidden items-center gap-1 sm:flex">
                      <ListChecks className="size-3" />
                      {fill(t.workspace.openActions, { count: openActions })}
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <span
                aria-live="polite"
                className={cn(
                  "flex items-center gap-1 text-[11px] font-medium text-success transition-opacity duration-200",
                  saved ? "opacity-100" : "opacity-0",
                )}
              >
                <Check className="size-3" strokeWidth={3} /> {t.common.saved}
              </span>

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label={t.workspace.noteActions}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <MoreHorizontal className="size-4" />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="panel-in absolute right-0 top-9 w-44 overflow-hidden rounded-md border border-border bg-background p-1 shadow-[0_4px_12px_rgba(0,0,0,.08)]"
                  >
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setDraft(title);
                        setEditing(true);
                      }}
                      className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[13px] hover:bg-muted"
                    >
                      <Pencil className="size-3.5 text-muted-foreground" />
                      {t.workspace.renameTitle}
                    </button>
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setConfirmDelete(true);
                      }}
                      className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[13px] text-danger hover:bg-danger/10"
                    >
                      <Trash2 className="size-3.5" />
                      {t.workspace.deleteNote}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <AudioBar />
        </div>

        <div className="border-b border-border px-2 sm:px-4">
          <div
            role="tablist"
            aria-label={t.workspace.sectionLabel}
            className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {tabs.map((t, i) => (
              <button
                key={t.key}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                id={`tab-${t.key}`}
                aria-selected={tab === t.key}
                aria-controls={`panel-${t.key}`}
                tabIndex={tab === t.key ? 0 : -1}
                onClick={() => setTab(t.key)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={cn(
                  "relative flex h-11 shrink-0 items-center gap-1.5 px-3 text-[13px] transition-colors duration-150",
                  tab === t.key
                    ? "font-semibold text-primary"
                    : "font-medium text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
                {typeof t.badge === "number" && t.badge > 0 && (
                  <span
                    className={cn(
                      "tabular rounded px-1 text-[11px] leading-4",
                      tab === t.key
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {t.badge}
                  </span>
                )}
                {tab === t.key && (
                  <span className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-accent" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div
          role="tabpanel"
          id={`panel-${tab}`}
          aria-labelledby={`tab-${tab}`}
          className="panel-in flex-1 pb-16 lg:pb-0"
          key={tab}
        >
          {tab === "summary" && note.summary && (
            <SummaryTab note={note} summary={note.summary} />
          )}
          {tab === "transcript" && <TranscriptTab lines={note.transcript ?? []} />}
          {tab === "mindmap" &&
            (note.mind_map ? (
              <MindMapTab root={note.mind_map.root} />
            ) : (
              <p className="py-20 text-center text-sm text-muted-foreground">
                {t.workspace.mindMapUnavailable}
              </p>
            ))}
          {tab === "actions" && <ActionsTab items={note.action_items} />}
        </div>
      </div>

      <DeleteDialog
        open={confirmDelete}
        title={title}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          router.push("/dashboard");
        }}
      />
    </PlayerProvider>
  );
}
