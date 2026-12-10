/* Transcript: search with result navigation, click-to-seek, active line. */

import { icon } from "./icons.js";
import {
  fill,
  formatTime,
  onLocaleChange,
  t,
} from "./i18n.js";
import { player, seek, subscribe } from "./audio-player.js";

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlight(text, query) {
  const q = query.trim();
  if (!q) return document.createTextNode(text);
  const parts = text.split(new RegExp(`(${escapeRegExp(q)})`, "gi"));
  const fragment = document.createDocumentFragment();
  for (const part of parts) {
    if (part.toLowerCase() === q.toLowerCase()) {
      const mark = document.createElement("mark");
      mark.textContent = part;
      fragment.appendChild(mark);
    } else if (part) {
      fragment.appendChild(document.createTextNode(part));
    }
  }
  return fragment;
}

function speakerStyle(name) {
  const styles = [
    { bg: "color-mix(in srgb, var(--primary) 16%, transparent)", fg: "var(--primary)" },
    { bg: "color-mix(in srgb, var(--success) 16%, transparent)", fg: "var(--success)" },
    { bg: "color-mix(in srgb, var(--processing) 18%, transparent)", fg: "var(--processing)" },
    { bg: "color-mix(in srgb, var(--accent) 18%, transparent)", fg: "var(--accent)" },
    { bg: "color-mix(in srgb, var(--danger) 14%, transparent)", fg: "var(--danger)" },
    { bg: "color-mix(in srgb, var(--ink) 10%, transparent)", fg: "var(--ink)" },
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return styles[hash % styles.length];
}

export function renderTranscript(container, lines) {
  if (!container) return;
  let query = "";
  let hit = 0;
  let matches = [];
  let rowNodes = [];

  container.innerHTML = `
    <div class="transcript-view">
      <div class="search-row">
        <div class="search-field">
          ${icon("search")}
          <input type="search" data-search aria-label="${t("transcript.searchTranscript")}"
            placeholder="${t("transcript.searchPlaceholder")}" />
          <button class="search-clear" type="button" data-clear hidden aria-label="${t("transcript.clearSearch")}">
            ${icon("x")}
          </button>
        </div>
        <div class="search-hits" data-hits hidden>
          <span class="search-count tabular" data-count>0 / 0</span>
          <button class="hit-btn" type="button" data-prev aria-label="${t("transcript.previousResult")}">${icon("chevron-up")}</button>
          <button class="hit-btn" type="button" data-next aria-label="${t("transcript.nextResult")}">${icon("chevron-down")}</button>
        </div>
      </div>
      <div data-empty-search hidden></div>
      <ol class="t-lines" data-lines></ol>
      <p class="empty-state" data-no-lines hidden></p>
    </div>`;

  const view = container.querySelector(".transcript-view");
  const search = view.querySelector("[data-search]");
  const clear = view.querySelector("[data-clear]");
  const hits = view.querySelector("[data-hits]");
  const count = view.querySelector("[data-count]");
  const prev = view.querySelector("[data-prev]");
  const next = view.querySelector("[data-next]");
  const emptySearch = view.querySelector("[data-empty-search]");
  const list = view.querySelector("[data-lines]");
  const noLines = view.querySelector("[data-no-lines]");

  if (!lines || lines.length === 0) {
    noLines.hidden = false;
    noLines.textContent = t("transcript.unavailable");
    view.querySelector(".search-row").hidden = true;
    return;
  }

  function buildRows() {
    list.innerHTML = "";
    rowNodes = lines.map((line, index) => {
      const style = speakerStyle(line.speaker);
      const item = document.createElement("li");
      const row = document.createElement("div");
      row.className = "t-row";
      row.dataset.index = String(index);

      const meta = document.createElement("div");
      meta.className = "t-row__meta";
      const speaker = document.createElement("span");
      speaker.className = "t-speaker";
      speaker.style.background = style.bg;
      speaker.style.color = style.fg;
      speaker.textContent = line.speaker;
      const time = document.createElement("button");
      time.type = "button";
      time.className = "t-time tabular";
      time.textContent = formatTime(line.start);
      time.setAttribute("aria-label", fill(t("transcript.playFrom"), { time: formatTime(line.start) }));
      time.addEventListener("click", () => seek(line.start));
      meta.append(speaker, time);

      const text = document.createElement("p");
      text.className = "t-text";
      text.appendChild(highlight(line.text, query));

      row.append(meta, text);
      item.appendChild(row);
      list.appendChild(item);
      return row;
    });
    paintActive();
  }

  function recomputeMatches() {
    const q = query.trim().toLowerCase();
    matches = q
      ? lines.reduce((acc, line, index) => {
          if (line.text.toLowerCase().includes(q)) acc.push(index);
          return acc;
        }, [])
      : [];
  }

  function paintHits() {
    clear.hidden = !query;
    hits.hidden = !query;
    count.textContent = `${matches.length === 0 ? 0 : hit + 1} / ${matches.length}`;
    prev.disabled = matches.length === 0;
    next.disabled = matches.length === 0;

    if (query && matches.length === 0) {
      emptySearch.hidden = false;
      emptySearch.className = "empty-search";
      emptySearch.innerHTML = `
        <p>${t("transcript.noResultsFound")}</p>
        <p>${fill(t("transcript.noResultsFor"), { query })}</p>
        <p>${t("transcript.noResultsHint")}</p>`;
    } else {
      emptySearch.hidden = true;
    }
  }

  function paintActive() {
    const activeIndex = lines.findIndex(
      (line) => player.current >= line.start && player.current < line.end,
    );
    rowNodes.forEach((row, index) => {
      row.classList.toggle(
        "is-active",
        index === activeIndex && (player.playing || player.current > 0),
      );
    });
  }

  function goTo(index) {
    if (matches.length === 0) return;
    hit = ((index % matches.length) + matches.length) % matches.length;
    const target = rowNodes[matches[hit]];
    target?.scrollIntoView({ block: "center", behavior: "smooth" });
    paintHits();
  }

  search.addEventListener("input", () => {
    query = search.value;
    hit = 0;
    recomputeMatches();
    buildRows();
    paintHits();
  });
  clear.addEventListener("click", () => {
    search.value = "";
    query = "";
    hit = 0;
    recomputeMatches();
    buildRows();
    paintHits();
    search.focus();
  });
  prev.addEventListener("click", () => goTo(hit - 1));
  next.addEventListener("click", () => goTo(hit + 1));

  recomputeMatches();
  buildRows();
  paintHits();

  const unsubscribe = subscribe(paintActive);
  const stopLocale = onLocaleChange(() => {
    if (!document.body.contains(view)) {
      stopLocale();
      unsubscribe();
      return;
    }
    buildRows();
    paintHits();
  });
}
