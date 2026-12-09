"use client";

import { useCallback, useRef, useState } from "react";
import {
  Maximize2,
  Minus,
  MousePointer2,
  Plus,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { fill, useLocale } from "@/lib/i18n/locale-provider";
import type { MindNode } from "@/lib/mock-data";

function Branch({
  node,
  depth,
  collapsed,
  toggle,
}: {
  node: MindNode;
  depth: number;
  collapsed: Set<string>;
  toggle: (id: string) => void;
}) {
  const { t } = useLocale();
  const hasChildren = node.children.length > 0;
  const open = hasChildren && !collapsed.has(node.id);
  const isRoot = depth === 0;

  return (
    <div className="flex items-center">
      <div className="relative flex items-center">
        <div
          className={cn(
            "flex max-w-[240px] items-center gap-1.5 rounded-lg border px-2.5 py-2 transition-colors duration-150",
            isRoot
              ? "border-accent/40 bg-accent-soft font-semibold"
              : "border-border bg-surface hover:border-accent/40",
          )}
        >
          <span
            className={cn(
              "line-clamp-3 text-left leading-5",
              isRoot ? "text-[13.5px] text-ink" : "text-[13px]",
            )}
          >
            {node.label}
          </span>
          {hasChildren && (
            <button
              type="button"
              onClick={() => toggle(node.id)}
              aria-expanded={open}
              aria-label={open ? fill(t.mindMap.collapse, { label: node.label }) : fill(t.mindMap.expand, { label: node.label })}
              className="ml-1 grid size-5 shrink-0 place-items-center rounded border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {open ? <Minus className="size-3" /> : <Plus className="size-3" />}
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="relative ml-6 flex flex-col gap-2.5">
          <span
            aria-hidden
            className="absolute -left-6 top-1/2 h-px w-6 bg-border"
          />
          <span
            aria-hidden
            className="absolute left-0 top-[18px] bottom-[18px] w-px bg-border"
          />
          {node.children.map((child) => (
            <div key={child.id} className="relative flex items-center">
              <span
                aria-hidden
                className="absolute -left-6 top-1/2 h-px w-6 bg-border"
              />
              <Branch
                node={child}
                depth={depth + 1}
                collapsed={collapsed}
                toggle={toggle}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MindMapTab({ root }: { root: MindNode }) {
  const { t } = useLocale();
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragging = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const [isDragging, setDragging] = useState(false);

  const toggle = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  function reset() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  return (
    <div className="relative h-[calc(100dvh-210px)] min-h-[500px] w-full overflow-hidden bg-sidebar/40">
      <div
        role="application"
        aria-label={t.mindMap.label}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          dragging.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
          setDragging(true);
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragging.current) return;
          setPan({
            x: dragging.current.px + (e.clientX - dragging.current.x),
            y: dragging.current.py + (e.clientY - dragging.current.y),
          });
        }}
        onPointerUp={() => {
          dragging.current = null;
          setDragging(false);
        }}
        onPointerCancel={() => {
          dragging.current = null;
          setDragging(false);
        }}
        className={cn(
          "h-full w-full touch-none",
          isDragging ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{
          backgroundImage:
            "radial-gradient(circle, var(--border) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      >
        <div
          className="absolute left-8 top-1/2 origin-left"
          style={{
            transform: `translate(${pan.x}px, calc(-50% + ${pan.y}px)) scale(${zoom})`,
            transition: isDragging ? "none" : "transform 180ms ease-out",
          }}
        >
          <Branch node={root} depth={0} collapsed={collapsed} toggle={toggle} />
        </div>
      </div>

      <div className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-md border border-border bg-background px-1 py-1 shadow-[0_1px_2px_rgba(0,0,0,.04)]">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))}
          aria-label={t.mindMap.zoomOut}
          className="grid size-7 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Minus className="size-3.5" />
        </button>
        <span className="tabular w-9 text-center text-[11px] text-muted-foreground">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.1).toFixed(2)))}
          aria-label={t.mindMap.zoomIn}
          className="grid size-7 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Plus className="size-3.5" />
        </button>
        <span className="mx-0.5 h-4 w-px bg-border" />
        <button
          type="button"
          onClick={reset}
          aria-label={t.mindMap.fitToScreen}
          className="grid size-7 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Maximize2 className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setCollapsed(new Set());
            reset();
          }}
          aria-label={t.mindMap.expandAll}
          className="grid size-7 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
        </button>
      </div>

      <p className="pointer-events-none absolute bottom-5 right-4 hidden items-center gap-1.5 text-[11px] text-muted-foreground sm:flex">
        <MousePointer2 className="size-3" /> {t.mindMap.dragToPan}
      </p>
    </div>
  );
}
