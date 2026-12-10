/* Simulated audio player. No audio file exists in the demo, so time
   advances on requestAnimationFrame; the API mirrors a real player. */

import { icon } from "./icons.js";
import { fill, formatTime, onLocaleChange, t } from "./i18n.js";

const SPEEDS = [1, 1.25, 1.5, 2];

export const player = {
  current: 0,
  duration: 0,
  playing: false,
  speed: 1,
};

const listeners = new Set();
let timer = null;
let last = 0;

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit() {
  listeners.forEach((fn) => fn(player));
}

export function initPlayer(duration) {
  clearInterval(timer);
  player.duration = Math.max(0, duration || 0);
  player.current = 0;
  player.playing = false;
  player.speed = 1;
  emit();
}

export function seek(seconds) {
  player.current = Math.min(Math.max(0, Number(seconds) || 0), player.duration);
  emit();
}

export function skip(delta) {
  seek(player.current + delta);
}

export function setSpeed(speed) {
  if (!SPEEDS.includes(speed)) return;
  player.speed = speed;
  emit();
}

function startClock() {
  clearInterval(timer);
  last = performance.now();
  timer = setInterval(() => {
    if (!player.playing) return;
    const now = performance.now();
    const delta = ((now - last) / 1000) * player.speed;
    last = now;
    const next = player.current + delta;
    if (next >= player.duration) {
      player.current = player.duration;
      player.playing = false;
      clearInterval(timer);
      emit();
      return;
    }
    player.current = next;
    emit();
  }, 100);
}

export function toggle() {
  if (player.duration <= 0) return;
  player.playing = !player.playing;
  if (player.playing) startClock();
  else clearInterval(timer);
  emit();
}

export function playerMarkup(duration) {
  const total = Math.max(1, Math.round(duration || 0));
  return `
    <div class="audio-bar" data-player>
      <button class="audio-play" type="button" data-play aria-label="${t("player.play")}">
        ${icon("play")}
      </button>
      <span class="audio-time tabular" data-current>00:00</span>
      <input class="audio-range" type="range" min="0" max="${total}" step="1" value="0"
        data-range aria-label="${t("player.audioPosition")}"
        aria-valuetext="${fill(t("player.positionOf"), { current: "00:00", duration: formatTime(total) })}" />
      <span class="audio-duration tabular">
        <span data-current-inline>00:00</span><span class="long"> / <span data-duration>${formatTime(total)}</span></span>
      </span>
      <div class="audio-skip">
        <button type="button" data-back5 aria-label="${t("player.back5")}">${icon("rotate-ccw")}</button>
        <button type="button" data-fwd5 aria-label="${t("player.forward5")}">${icon("rotate-cw")}</button>
      </div>
      <div class="speed-group" role="group" aria-label="${t("player.playbackSpeed")}">
        ${SPEEDS.map(
          (speed) => `<button class="speed-btn tabular${speed === 1 ? " is-active" : ""}"
            type="button" data-speed="${speed}" aria-pressed="${speed === 1}">${speed}x</button>`,
        ).join("")}
      </div>
    </div>`;
}

export function mountPlayer(root) {
  if (!root) return () => {};
  const playButton = root.querySelector("[data-play]");
  const range = root.querySelector("[data-range]");
  const durationNode = root.querySelector("[data-duration]");
  const speeds = [...root.querySelectorAll("[data-speed]")];

  playButton?.addEventListener("click", toggle);
  root.querySelector("[data-back5]")?.addEventListener("click", () => skip(-5));
  root.querySelector("[data-fwd5]")?.addEventListener("click", () => skip(5));
  range?.addEventListener("input", () => seek(Number(range.value)));
  speeds.forEach((button) =>
    button.addEventListener("click", () => setSpeed(Number(button.dataset.speed))),
  );

  const render = () => {
    const percent = player.duration > 0 ? (player.current / player.duration) * 100 : 0;
    if (range) {
      range.value = String(Math.round(player.current));
      range.style.background = `linear-gradient(to right, var(--primary) ${percent}%, var(--border) ${percent}%)`;
      range.setAttribute(
        "aria-valuetext",
        fill(t("player.positionOf"), {
          current: formatTime(player.current),
          duration: formatTime(player.duration),
        }),
      );
    }
    const current = formatTime(player.current);
    root.querySelectorAll("[data-current], [data-current-inline]").forEach((node) => {
      node.textContent = current;
    });
    if (durationNode) durationNode.textContent = formatTime(player.duration);
    if (playButton) {
      playButton.innerHTML = icon(player.playing ? "pause" : "play", player.playing ? "" : "play-offset");
      playButton.setAttribute(
        "aria-label",
        player.playing ? t("player.pause") : t("player.play"),
      );
    }
    speeds.forEach((button) => {
      const active = Number(button.dataset.speed) === player.speed;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  };

  render();
  const unsubscribe = subscribe(render);
  const stopLocale = onLocaleChange(render);
  return () => {
    unsubscribe();
    stopLocale();
  };
}
