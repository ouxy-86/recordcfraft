/* Note workspace: title, player, tabs, processing and failure states. */

import { hydrateIcons } from "./icons.js";
import { escapeHtml, mountShell, refreshShellNotes, toast } from "./app.js";
import {
  advancePipeline,
  deleteNote,
  getNote,
  requireSession,
  retryNote,
  updateNote,
} from "./api.js";
import {
  fill,
  formatDuration,
  formatRelative,
  onLocaleChange,
  t,
} from "./i18n.js";
import { icon } from "./icons.js";
import { initPlayer, mountPlayer, playerMarkup } from "./audio-player.js";
import { renderTranscript } from "./transcript.js";
import { renderActionItems } from "./action-items.js";
import { renderMindMap } from "./mindmap.js";

const session = requireSession();

if (session) {
  const id = new URLSearchParams(location.search).get("id") || "";
  const root = document.querySelector("[data-note-root]");
  const dialog = document.querySelector("[data-delete-dialog]");
  const deleteMessage = document.querySelector("[data-delete-message]");
  const deleteConfirm = document.querySelector("[data-delete-confirm]");

  let activeTab = "summary";
  let cleanupPlayer = null;
  let pipelineTimer = null;
  let currentNote = getNote(id);

  hydrateIcons();
  mountShell({ session, activeId: id });

  const TABS = () => [
    { key: "summary", label: t("workspace.summary") },
    { key: "transcript", label: t("workspace.transcript") },
    { key: "mindmap", label: t("workspace.mindMap") },
    {
      key: "actions",
      label: t("workspace.actionItems"),
      badge: (currentNote?.action_items || []).filter((item) => !item.is_completed).length,
    },
  ];

  function stopAll() {
    cleanupPlayer?.();
    cleanupPlayer = null;
    clearInterval(pipelineTimer);
    pipelineTimer = null;
  }

  function openCount() {
    return (currentNote?.action_items || []).filter((item) => !item.is_completed).length;
  }

  /* ---------------- not found ---------------- */

  function renderNotFound() {
    stopAll();
    root.innerHTML = `
      <div class="not-found">
        <div class="not-found__inner">
          <span class="not-found__icon">${icon("file-question-mark")}</span>
          <h1>${t("workspace.noteNotFound")}</h1>
          <p>${t("workspace.noteNotFoundHint")}</p>
          <a href="dashboard.html">${icon("arrow-left")}<span>${t("common.backToDashboard")}</span></a>
        </div>
      </div>`;
  }

  /* ---------------- processing ---------------- */

  const ORDER = ["uploading", "transcribing", "analyzing"];

  function renderProcessing() {
    stopAll();
    const note = currentNote;
    const failed = note.status === "failed";
    const index = ORDER.indexOf(note.status);

    if (failed) {
      root.innerHTML = `
        <div class="processing">
          <div class="processing__head">
            <div style="min-width:0">
              <p class="processing__title">${escapeHtml(note.title)}</p>
              <p class="processing__meta tabular">${formatRelative(note.created_at)}</p>
            </div>
            <span class="processing__badge is-failed">${icon("alert-triangle")}<span>${t("processing.failed")}</span></span>
          </div>
          <div class="processing__center">
            <div class="fail-card">
              <span class="fail-card__icon">${icon("alert-triangle")}</span>
              <h2>${t("processing.processingFailed")}</h2>
              <p>${escapeHtml(note.error_message || t("processing.failedFallback"))}</p>
              <div class="fail-card__actions">
                <button class="btn btn--primary" type="button" data-retry>${t("processing.tryAgain")}</button>
                <button class="btn btn--secondary" type="button" data-delete-note>
                  ${icon("trash-2")}<span>${t("common.delete")}</span>
                </button>
              </div>
              <a class="fail-card__back" href="dashboard.html">
                ${icon("arrow-left")}<span>${t("common.backToDashboard")}</span>
              </a>
            </div>
          </div>
        </div>`;

      root.querySelector("[data-retry]").addEventListener("click", (event) => {
        const button = event.currentTarget;
        button.disabled = true;
        button.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>${t("processing.retrying")}</span>`;
        retryNote(note.id);
        currentNote = getNote(note.id);
        renderProcessing();
      });
      root.querySelector("[data-delete-note]").addEventListener("click", () => askDelete(note));
      return;
    }

    const steps = [
      { title: t("processing.uploadingAudio"), hint: t("processing.uploadingHint") },
      { title: t("processing.transcribingSpeech"), hint: t("processing.transcribingHint") },
      { title: t("processing.analyzingMeeting"), hint: t("processing.analyzingHint") },
    ];

    root.innerHTML = `
      <div class="processing">
        <div class="processing__head">
          <div style="min-width:0">
            <p class="processing__title">${escapeHtml(note.title)}</p>
            <p class="processing__meta tabular">${formatRelative(note.created_at)}</p>
          </div>
          <span class="processing__badge">
            <span class="status-dot"></span><span>${t("processing.processing")}</span>
          </span>
        </div>
        <div class="processing__center">
          <div class="pipeline-card">
            <h2>${t("processing.processingTitle")}</h2>
            <p class="pipeline-card__hint">${t("processing.processingHint")}</p>
            <ol class="pipeline">
              ${steps
                .map((step, i) => {
                  const done = index > i;
                  const active = index === i;
                  return `<li class="pipeline-step${done ? " is-done" : ""}${active ? " is-active" : ""}">
                    ${
                      i < steps.length - 1
                        ? '<span class="pipeline-step__rail" aria-hidden="true"></span>'
                        : ""
                    }
                    <span class="pipeline-step__dot">${
                      done ? icon("check") : "<i></i>"
                    }</span>
                    <div>
                      <p class="pipeline-step__title">${step.title}</p>
                      <p class="pipeline-step__hint">${
                        active ? step.hint : done ? t("processing.done") : t("processing.waiting")
                      }</p>
                    </div>
                  </li>`;
                })
                .join("")}
            </ol>
            <p class="pipeline-card__foot">${t("processing.closeTabHint")}</p>
          </div>
        </div>
      </div>`;

    clearInterval(pipelineTimer);
    pipelineTimer = setInterval(() => {
      const next = advancePipeline(note.id);
      if (!next) {
        clearInterval(pipelineTimer);
        return;
      }
      currentNote = next;
      refreshShellNotes(next.id);
      if (next.status === "completed") {
        clearInterval(pipelineTimer);
        activeTab = "summary";
        renderNote();
      } else {
        renderProcessing();
      }
    }, 3600);
  }

  /* ---------------- completed note ---------------- */

  function tabContent() {
    const note = currentNote;
    const host = document.createElement("div");
    if (activeTab === "summary" && note.summary) host.innerHTML = summaryMarkup(note);
    else if (activeTab === "transcript") host.innerHTML = `<div data-transcript></div>`;
    else if (activeTab === "mindmap")
      host.innerHTML = note.mind_map
        ? `<div data-mindmap></div>`
        : `<p class="empty-state">${t("workspace.mindMapUnavailable")}</p>`;
    else if (activeTab === "actions") host.innerHTML = `<div data-actions></div>`;
    return host;
  }

  function summaryMarkup(note) {
    const summary = note.summary;
    return `
      <div class="summary-view">
        <div class="summary-head">
          <h2>${t("summary.title")}</h2>
          <button class="copy-btn" type="button" data-copy>
            ${icon("copy")}<span>${t("summary.copySummary")}</span>
          </button>
        </div>
        <section class="summary-overview">
          <h3>${icon("sparkles")}<span>${t("summary.executiveOverview")}</span></h3>
          <p>${escapeHtml(summary.overview)}</p>
        </section>
        <section class="summary-section">
          <h3>${t("summary.keyDiscussionPoints")}</h3>
          ${
            summary.key_points.length
              ? `<ul class="summary-points">${summary.key_points
                  .map((point) => `<li><span>${escapeHtml(point)}</span></li>`)
                  .join("")}</ul>`
              : `<p class="muted" style="margin-top:8px;font-size:14px">${t("summary.noKeyPoints")}</p>`
          }
        </section>
        ${
          summary.decisions.length
            ? `<section class="summary-section">
                <h3>${icon("gavel")}<span>${t("summary.decisions")}</span></h3>
                <ul class="summary-decisions">
                  ${summary.decisions
                    .map((decision) => `<li>${icon("check")}<span>${escapeHtml(decision)}</span></li>`)
                    .join("")}
                </ul>
              </section>`
            : ""
        }
      </div>`;
  }

  function paintTabs() {
    const tabs = TABS();
    const bar = root.querySelector("[data-tabs]");
    if (!bar) return;
    bar.innerHTML = tabs
      .map(
        (tab) => `<button class="tab${tab.key === activeTab ? " is-active" : ""}" type="button"
          role="tab" id="tab-${tab.key}" aria-selected="${tab.key === activeTab}"
          aria-controls="panel-${tab.key}" tabindex="${tab.key === activeTab ? 0 : -1}"
          data-tab="${tab.key}">
          ${tab.label}
          ${
            tab.badge
              ? `<span class="tab__badge tabular" data-badge>${tab.badge}</span>`
              : ""
          }
        </button>`,
      )
      .join("");
    for (const button of bar.querySelectorAll("[data-tab]")) {
      button.addEventListener("click", () => selectTab(button.dataset.tab));
      button.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        const keys = TABS().map((tab) => tab.key);
        const at = keys.indexOf(activeTab);
        const next = event.key === "ArrowRight" ? (at + 1) % keys.length : (at - 1 + keys.length) % keys.length;
        selectTab(keys[next]);
        root.querySelector(`[data-tab="${keys[next]}"]`)?.focus();
      });
    }
  }

  function selectTab(key) {
    activeTab = key;
    paintTabs();
    paintPanel();
  }

  function paintPanel() {
    const panel = root.querySelector("[data-panel]");
    if (!panel) return;
    panel.id = `panel-${activeTab}`;
    panel.setAttribute("aria-labelledby", `tab-${activeTab}`);
    panel.replaceChildren(...tabContent().childNodes);
    panel.classList.remove("panel-in");
    void panel.offsetWidth;
    panel.classList.add("panel-in");

    if (activeTab === "transcript") {
      renderTranscript(panel.querySelector("[data-transcript]"), currentNote.transcript || []);
    } else if (activeTab === "mindmap" && currentNote.mind_map) {
      renderMindMap(panel.querySelector("[data-mindmap]"), currentNote.mind_map.root);
    } else if (activeTab === "actions") {
      renderActionItems(panel.querySelector("[data-actions]"), currentNote.id, currentNote.action_items, () => {
        currentNote = getNote(currentNote.id);
        paintTabs();
        paintMeta();
      });
    } else if (activeTab === "summary") {
      panel.querySelector("[data-copy]")?.addEventListener("click", async () => {
        const summary = currentNote.summary;
        const markdown = [
          `# ${currentNote.title}`,
          "",
          `## ${t("summary.executiveOverview")}`,
          summary.overview,
          "",
          `## ${t("summary.keyDiscussionPoints")}`,
          ...summary.key_points.map((point) => `- ${point}`),
          ...(summary.decisions.length
            ? ["", `## ${t("summary.decisions")}`, ...summary.decisions.map((item) => `- ${item}`)]
            : []),
        ].join("\n");
        try {
          await navigator.clipboard.writeText(markdown);
          toast(t("toast.summaryCopied"));
        } catch {
          toast(t("summary.copied"));
        }
      });
    }
  }

  function paintMeta() {
    const meta = root.querySelector("[data-meta]");
    if (!meta) return;
    const note = currentNote;
    const parts = [`<span>${formatRelative(note.created_at)}</span>`];
    if (note.duration_seconds > 0) {
      parts.push('<span class="sep" aria-hidden="true">·</span>');
      parts.push(`<span>${formatDuration(note.duration_seconds)}</span>`);
    }
    const open = openCount();
    if (open > 0) {
      parts.push('<span class="sep open-count" aria-hidden="true">·</span>');
      parts.push(
        `<span class="open-count">${icon("list-checks")}<span>${fill(
          t("workspace.openActions"),
          { count: open },
        )}</span></span>`,
      );
    }
    meta.innerHTML = parts.join("");
  }

  function renderNote() {
    stopAll();
    const note = currentNote;
    document.title = `${note.title} — recordcfraft`;
    initPlayer(note.duration_seconds || 0);

    root.innerHTML = `
      <div class="note">
        <div class="note__top">
          <div class="note__header">
            <div class="note__headtext">
              <button class="title-btn" type="button" data-title-button title="${t("workspace.clickToRename")}">
                <span data-title>${escapeHtml(note.title)}</span>${icon("pencil")}
              </button>
              <input class="title-input" type="text" data-title-input hidden
                aria-label="${t("workspace.noteTitle")}" maxlength="120" />
              <p class="note__meta tabular" data-meta></p>
            </div>
            <div class="note__actions">
              <span class="saved-flag" data-saved>${icon("check")}<span>${t("common.saved")}</span></span>
              <div class="menu-anchor">
                <button class="icon-btn" type="button" data-note-menu
                  aria-haspopup="menu" aria-expanded="false"
                  aria-label="${t("workspace.noteActions")}">${icon("more-horizontal")}</button>
                <div class="note-menu" data-note-menu-panel role="menu" hidden>
                  <button type="button" role="menuitem" data-rename>
                    ${icon("pencil")}<span>${t("workspace.renameTitle")}</span>
                  </button>
                  <button type="button" role="menuitem" class="is-danger" data-delete>
                    ${icon("trash-2")}<span>${t("workspace.deleteNote")}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          ${playerMarkup(note.duration_seconds)}
        </div>

        <div class="tabs-wrap">
          <div class="tabs" role="tablist" aria-label="${t("workspace.sectionLabel")}" data-tabs></div>
        </div>

        <div class="tab-panel" role="tabpanel" data-panel></div>
      </div>`;

    cleanupPlayer = mountPlayer(root.querySelector("[data-player]"));
    paintTabs();
    paintPanel();
    paintMeta();

    const titleButton = root.querySelector("[data-title-button]");
    const titleInput = root.querySelector("[data-title-input]");
    const titleText = root.querySelector("[data-title]");

    function startEditing() {
      if (!titleInput) return;
      titleInput.value = currentNote.title;
      titleInput.hidden = false;
      titleButton.hidden = true;
      titleInput.focus();
      titleInput.select();
    }

    function commit() {
      if (!titleInput || titleInput.hidden) return;
      const next = titleInput.value.trim();
      titleInput.hidden = true;
      titleButton.hidden = false;
      if (!next || next === currentNote.title) return;
      currentNote = updateNote(currentNote.id, { title: next });
      titleText.textContent = next;
      document.title = `${next} — recordcfraft`;
      refreshShellNotes(currentNote.id);
      const saved = root.querySelector("[data-saved]");
      saved?.classList.add("is-visible");
      setTimeout(() => saved?.classList.remove("is-visible"), 2200);
      toast(t("toast.titleSaved"));
    }

    titleButton.addEventListener("click", startEditing);
    titleInput.addEventListener("blur", commit);
    titleInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        commit();
      }
      if (event.key === "Escape") {
        titleInput.value = currentNote.title;
        titleInput.hidden = true;
        titleButton.hidden = false;
      }
    });

    const menuButton = root.querySelector("[data-note-menu]");
    const menuPanel = root.querySelector("[data-note-menu-panel]");
    menuButton.addEventListener("click", () => {
      const open = menuPanel.hidden;
      menuPanel.hidden = !open;
      menuButton.setAttribute("aria-expanded", String(open));
    });
    menuPanel.addEventListener("click", (event) => {
      if (event.target.closest("[data-rename]")) {
        menuPanel.hidden = true;
        menuButton.setAttribute("aria-expanded", "false");
        startEditing();
      }
      if (event.target.closest("[data-delete]")) {
        menuPanel.hidden = true;
        menuButton.setAttribute("aria-expanded", "false");
        askDelete(currentNote);
      }
    });
  }

  /* ---------------- delete dialog ---------------- */

  function askDelete(note) {
    if (!dialog) return;
    deleteMessage.textContent = fill(t("deleteDialog.message"), { title: note.title });
    deleteConfirm.textContent = t("common.delete");
    dialog.dataset.noteId = note.id;
    dialog.showModal();
  }

  deleteConfirm?.addEventListener("click", () => {
    const noteId = dialog.dataset.noteId;
    deleteConfirm.disabled = true;
    deleteConfirm.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>${t("common.deleting")}</span>`;
    setTimeout(() => {
      deleteNote(noteId);
      location.href = "dashboard.html";
    }, 420);
  });
  document.querySelector("[data-delete-cancel]")?.addEventListener("click", () => dialog.close());
  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog?.addEventListener("close", () => {
    deleteConfirm.disabled = false;
    deleteConfirm.textContent = t("common.delete");
  });

  /* close the note menu on outside click */
  document.addEventListener("mousedown", (event) => {
    const panel = root.querySelector("[data-note-menu-panel]");
    if (!panel || panel.hidden) return;
    if (!event.target.closest(".menu-anchor")) {
      panel.hidden = true;
      root.querySelector("[data-note-menu]")?.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const panel = root.querySelector("[data-note-menu-panel]");
    if (panel && !panel.hidden) {
      panel.hidden = true;
      root.querySelector("[data-note-menu]")?.setAttribute("aria-expanded", "false");
    }
  });

  onLocaleChange(() => {
    if (!currentNote) return;
    if (currentNote.status === "completed") {
      paintTabs();
      paintPanel();
      paintMeta();
    } else if (currentNote.status === "failed") {
      renderProcessing();
    } else {
      renderProcessing();
    }
  });

  /* ---------------- boot ---------------- */

  function boot() {
    currentNote = getNote(id);
    if (!currentNote) {
      renderNotFound();
      return;
    }
    if (currentNote.status === "completed") renderNote();
    else renderProcessing();
  }

  boot();
}
