"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AudioLines,
  LogOut,
  Menu,
  Plus,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PreferencesMenu } from "@/components/preferences-menu";
import { StatusBadge } from "@/components/status-badge";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { NoteStatus } from "@/lib/mock-data";

export type SidebarNote = {
  id: string;
  title: string;
  created_at: string;
  duration_seconds: number;
  status: NoteStatus;
};

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/dashboard"
      onClick={onNavigate}
      className="flex items-center gap-2 rounded-md px-1 py-1 text-[15px] font-bold tracking-tight"
    >
      <span className="grid size-6 place-items-center rounded-[6px] bg-primary text-primary-foreground">
        <AudioLines className="size-3.5" aria-hidden />
      </span>
      recordcfraft
    </Link>
  );
}

function NoteList({
  notes,
  onNavigate,
}: {
  notes: SidebarNote[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { t, formatRelative, formatDuration } = useLocale();

  return (
    <nav aria-label={t.sidebar.notesList} className="mt-1">
      <div className="flex items-center justify-between px-1 pb-1.5">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
          {t.sidebar.notes}
        </h2>
        <span className="tabular text-[11px] text-muted-foreground">{notes.length}</span>
      </div>

      <ul className="flex flex-col gap-0.5">
        {notes.map((note) => {
          const href = `/dashboard/notes/${note.id}`;
          const active = pathname === href;
          return (
            <li key={note.id}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex flex-col gap-1 rounded-md px-2.5 py-2 transition-colors duration-150",
                  active
                    ? "border border-border bg-surface shadow-[0_1px_2px_rgba(22,60,58,0.07)]"
                    : "border border-transparent hover:bg-surface/60",
                )}
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute inset-y-1.5 left-0 w-[2px] rounded-full bg-primary"
                  />
                )}
                <span className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "truncate text-[13px] leading-5",
                      active ? "font-semibold" : "font-medium",
                    )}
                  >
                    {note.title}
                  </span>
                  <StatusBadge status={note.status} compact />
                </span>
                <span
                  suppressHydrationWarning
                  className="tabular text-[11px] text-muted-foreground"
                >
                  {formatRelative(note.created_at)}
                  {note.duration_seconds > 0 && ` · ${formatDuration(note.duration_seconds)}`}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {notes.length === 0 && (
        <p className="px-1 py-6 text-[13px] leading-relaxed text-muted-foreground">
          {t.sidebar.empty}
        </p>
      )}
    </nav>
  );
}

function ProfileMenu({
  name,
  email,
  placement = "up",
}: {
  name: string;
  email: string;
  placement?: "up" | "down";
}) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const tooltip = name || email;

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative shrink-0" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={tooltip}
        title={tooltip}
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full border border-primary/25 bg-primary/10 text-primary transition-colors hover:bg-primary/20",
          open && "bg-primary/20",
        )}
      >
        <UserRound className="size-5" aria-hidden />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t.sidebar.profileMenu}
          className={cn(
            "panel-in absolute z-40 w-[248px] rounded-lg border border-border bg-surface p-1.5 text-foreground shadow-[0_16px_40px_-18px_rgba(16,48,47,0.45)]",
            placement === "up" ? "bottom-12 left-0" : "right-0 top-12",
          )}
        >
          <div className="px-2.5 pb-2 pt-2">
            <p className="truncate text-[13px] font-semibold">{name}</p>
            <p className="truncate text-[12px] text-muted-foreground">{email}</p>
          </div>
          <div className="my-1 border-t border-border" aria-hidden />
          <button
            type="button"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] text-foreground/85 transition-colors hover:bg-muted"
          >
            <Settings className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="min-w-0 flex-1 truncate">{t.sidebar.accountSettings}</span>
          </button>
          <a
            href="/api/demo-logout"
            role="menuitem"
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] text-foreground/85 transition-colors hover:bg-muted"
          >
            <LogOut className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="min-w-0 flex-1 truncate">{t.sidebar.logout}</span>
          </a>
        </div>
      )}
    </div>
  );
}

function SidebarContent({
  notes,
  email,
  name,
  showBrand = true,
  onNavigate,
}: {
  notes: SidebarNote[];
  email: string;
  name: string;
  showBrand?: boolean;
  onNavigate?: () => void;
}) {
  const { t } = useLocale();
  return (
    <div className="flex h-full flex-col">
      <div className="px-3 pt-4">
        {showBrand && <Brand onNavigate={onNavigate} />}
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-md bg-primary text-[13px] font-semibold text-primary-foreground transition-[filter] duration-150 hover:brightness-[1.08]"
        >
          <Plus className="size-4" aria-hidden />
          {t.sidebar.newNote}
        </Link>
      </div>

      <div className="scroll-slim mt-4 flex-1 overflow-y-auto px-3 pb-4">
        <NoteList notes={notes} onNavigate={onNavigate} />
      </div>

      <div className="border-t border-border px-3 py-2.5">
        <div className="flex items-center gap-2">
          <ProfileMenu name={name} email={email} />
          <span className="ms-auto shrink-0">
            <PreferencesMenu />
          </span>
          <a
            href="/api/demo-logout"
            aria-label={t.sidebar.logout}
            title={t.sidebar.logout}
            className="grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-ink"
          >
            <LogOut className="size-[18px]" aria-hidden />
          </a>
        </div>
      </div>
    </div>
  );
}

export function AppShell({
  notes,
  email,
  name,
  children,
}: {
  notes: SidebarNote[];
  email: string;
  name: string;
  children: React.ReactNode;
}) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-dvh bg-background">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] border-r border-border bg-sidebar lg:block">
        <SidebarContent notes={notes} email={email} name={name} />
      </aside>

      {/* Drawer mobile */}
      <div
        className={cn(
          "fixed inset-0 z-40 lg:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!open}
      >
        <button
          type="button"
          tabIndex={open ? 0 : -1}
          aria-label={t.common.closeMenu}
          onClick={() => setOpen(false)}
          className={cn(
            "absolute inset-0 bg-black/40 transition-opacity duration-200",
            open ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          className={cn(
            "absolute inset-y-0 left-0 w-[280px] border-r border-border bg-sidebar transition-transform duration-200 ease-[cubic-bezier(.2,.8,.2,1)]",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between px-3 pt-3">
            <Brand />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.common.closeMenu}
              className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-background"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="h-[calc(100%-3.25rem)]">
            <SidebarContent
              notes={notes}
              email={email}
              name={name}
              showBrand={false}
              onNavigate={() => setOpen(false)}
            />
          </div>
        </div>
      </div>

      {/* Konten */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-[260px]">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-background/90 px-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t.common.openMenu}
            aria-expanded={open}
            className="grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-muted"
          >
            <Menu className="size-5" />
          </button>
          <Brand />
          <span className="ml-auto shrink-0">
            <PreferencesMenu placement="down" />
          </span>
          <ProfileMenu name={name} email={email} placement="down" />
        </header>
        <main id="konten" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
