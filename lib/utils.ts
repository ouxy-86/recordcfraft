import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 02:14 — mono, tabular */
export function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}



/** Warna pembicara deterministik dari nama (token tema, terbaca terang/gelap). */
const SPEAKER_STYLES = [
  { bg: "color-mix(in srgb, var(--primary) 16%, transparent)", fg: "var(--primary)" },
  { bg: "color-mix(in srgb, var(--success) 16%, transparent)", fg: "var(--success)" },
  { bg: "color-mix(in srgb, var(--processing) 18%, transparent)", fg: "var(--processing)" },
  { bg: "color-mix(in srgb, var(--accent) 18%, transparent)", fg: "var(--accent)" },
  { bg: "color-mix(in srgb, var(--danger) 14%, transparent)", fg: "var(--danger)" },
  { bg: "color-mix(in srgb, var(--ink) 10%, transparent)", fg: "var(--ink)" },
];

export function speakerStyle(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return SPEAKER_STYLES[hash % SPEAKER_STYLES.length];
}
