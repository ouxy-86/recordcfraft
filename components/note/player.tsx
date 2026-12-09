"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { cn, formatTime } from "@/lib/utils";
import { fill, useLocale } from "@/lib/i18n/locale-provider";

type PlayerValue = {
  current: number;
  duration: number;
  playing: boolean;
  speed: number;
  toggle: () => void;
  seek: (seconds: number) => void;
  skip: (delta: number) => void;
  setSpeed: (speed: number) => void;
};

const PlayerContext = createContext<PlayerValue | null>(null);

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer harus dipakai di dalam PlayerProvider");
  return ctx;
}

const SPEEDS = [1, 1.25, 1.5, 2];

export function PlayerProvider({
  duration,
  children,
}: {
  duration: number;
  children: React.ReactNode;
}) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const frame = useRef<number | null>(null);
  const last = useRef<number>(0);

  /**
   * UI demo: belum ada file audio. Waktu berjalan secara simulasi.
   * Diganti <audio> + signed URL pada fase workspace.
   */
  useEffect(() => {
    if (!playing) return;
    last.current = performance.now();

    function tick(now: number) {
      const delta = ((now - last.current) / 1000) * speed;
      last.current = now;
      setCurrent((prev) => {
        const next = prev + delta;
        if (next >= duration) {
          setPlaying(false);
          return duration;
        }
        return next;
      });
      frame.current = requestAnimationFrame(tick);
    }

    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [playing, speed, duration]);

  const seek = useCallback(
    (seconds: number) => {
      setCurrent(Math.min(Math.max(0, seconds), duration));
    },
    [duration],
  );

  const skip = useCallback(
    (delta: number) => {
      setCurrent((prev) => Math.min(Math.max(0, prev + delta), duration));
    },
    [duration],
  );

  const toggle = useCallback(() => setPlaying((p) => !p), []);

  const value = useMemo(
    () => ({ current, duration, playing, speed, toggle, seek, skip, setSpeed }),
    [current, duration, playing, speed, toggle, seek, skip],
  );

  return (
    <PlayerContext.Provider value={value}>
      {children}
    </PlayerContext.Provider>
  );
}

export function AudioBar() {
  const { t } = useLocale();
  const { current, duration, playing, speed, toggle, seek, skip, setSpeed } =
    usePlayer();
  const percent = duration > 0 ? (current / duration) * 100 : 0;

  return (
    <div className="flex items-center gap-2 px-4 py-2.5 sm:gap-3">
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? t.player.pause : t.player.play}
        className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-[filter] duration-150 hover:brightness-95"
      >
        {playing ? (
          <Pause className="size-4" fill="currentColor" />
        ) : (
          <Play className="ml-0.5 size-4" fill="currentColor" />
        )}
      </button>

      <span className="tabular hidden text-[12px] text-muted-foreground sm:block">
        {formatTime(current)}
      </span>

      <input
        type="range"
        min={0}
        max={duration}
        step={1}
        value={Math.round(current)}
        aria-label={t.player.audioPosition}
        aria-valuetext={fill(t.player.positionOf, {
          current: formatTime(current),
          duration: formatTime(duration),
        })}
        onChange={(e) => seek(Number(e.target.value))}
        className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-border accent-primary [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
        style={{
          background: `linear-gradient(to right, var(--primary) ${percent}%, var(--border) ${percent}%)`,
        }}
      />

      <span className="tabular shrink-0 text-[12px] text-muted-foreground">
        {formatTime(current)} <span className="hidden sm:inline">/ {formatTime(duration)}</span>
      </span>

      <div className="hidden items-center gap-0.5 rounded-md border border-border p-0.5 sm:flex">
        <button
          type="button"
          onClick={() => skip(-5)}
          aria-label={t.player.back5}
          className="grid size-7 place-items-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => skip(5)}
          aria-label={t.player.forward5}
          className="grid size-7 place-items-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <RotateCw className="size-3.5" />
        </button>
      </div>

      <div
        role="group"
        aria-label={t.player.playbackSpeed}
        className="flex shrink-0 items-center rounded-md border border-border p-0.5"
      >
        {SPEEDS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSpeed(s)}
            aria-pressed={speed === s}
            className={cn(
              "tabular rounded px-1.5 py-1 text-[11px] transition-colors duration-150",
              speed === s
                ? "bg-primary/10 font-semibold text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {s}x
          </button>
        ))}
      </div>
    </div>
  );
}
