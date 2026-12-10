/* Audio dropzone: validation, simulated progress, then open the note. */

import { createNoteFromFile } from "./api.js";
import { applyTranslations, fill, onLocaleChange, t } from "./i18n.js";

const ACCEPTED = [".mp3", ".wav", ".m4a", ".webm", ".ogg"];
const MAX_BYTES = 50 * 1024 * 1024;

export function initUpload() {
  const idle = document.querySelector("[data-upload-idle]");
  const card = document.querySelector("[data-upload-progress]");
  const dropzone = document.querySelector("[data-dropzone]");
  const input = document.querySelector("[data-file-input]");
  const errorBox = document.querySelector("[data-upload-error]");
  const errorText = document.querySelector("[data-error-text]");
  const nameNode = document.querySelector("[data-file-name]");
  const metaNode = document.querySelector("[data-file-meta]");
  const progressBar = document.querySelector("[data-progressbar]");
  const progressFill = document.querySelector("[data-progress-fill]");
  const statusNode = document.querySelector("[data-upload-status]");

  if (!idle || !card) return;

  let file = null;
  let progress = 0;
  let timer = null;
  let inFlight = false;

  function showError(message) {
    if (!errorBox || !errorText) return;
    errorText.textContent = message;
    errorBox.hidden = false;
  }

  function clearError() {
    if (errorBox) errorBox.hidden = true;
  }

  function validate(picked) {
    const ext = `.${(picked.name.split(".").pop() || "").toLowerCase()}`;
    if (!ACCEPTED.includes(ext)) return t("upload.unsupportedFormat");
    if (picked.size > MAX_BYTES) {
      return fill(t("upload.fileTooLarge"), {
        size: (picked.size / (1024 * 1024)).toFixed(0),
      });
    }
    return null;
  }

  function setProgress(value) {
    progress = Math.min(100, value);
    if (progressFill) progressFill.style.width = `${progress}%`;
    progressBar?.setAttribute("aria-valuenow", String(Math.round(progress)));
    if (metaNode && file) {
      metaNode.textContent = `${(file.size / (1024 * 1024)).toFixed(1)}MB · ${Math.round(
        progress,
      )}%`;
    }
  }

  function setStatus(text, spinner = false) {
    if (!statusNode) return;
    statusNode.innerHTML = spinner
      ? `<span class="spinner" aria-hidden="true"></span><span>${text}</span>`
      : `<span>${text}</span>`;
  }

  function reset() {
    clearInterval(timer);
    window.removeEventListener("beforeunload", beforeUnloadGuard);
    inFlight = false;
    file = null;
    progress = 0;
    clearError();
    card.hidden = true;
    idle.hidden = false;
    if (input) input.value = "";
    document.body.classList.remove("no-scroll");
  }

  function finish() {
    clearInterval(timer);
    window.removeEventListener("beforeunload", beforeUnloadGuard);
    inFlight = false;
    setProgress(100);
    setStatus(t("upload.done"));
    if (metaNode) metaNode.textContent = `${(file.size / (1024 * 1024)).toFixed(1)}MB · ${t("upload.done")}`;
    setTimeout(() => {
      setStatus(t("upload.openingNote"), true);
      const note = createNoteFromFile(file);
      if (!note.duration_seconds) {
        // stored value is filled by the simulated pipeline later
      }
      setTimeout(() => {
        location.href = `note.html?id=${encodeURIComponent(note.id)}`;
      }, 450);
    }, 500);
  }

  function start(picked) {
    const problem = validate(picked);
    if (problem) {
      showError(problem);
      idle.hidden = false;
      card.hidden = true;
      return;
    }
    clearError();
    file = picked;
    inFlight = true;
    idle.hidden = true;
    card.hidden = false;
    if (nameNode) nameNode.textContent = picked.name;
    setProgress(0);
    setStatus(t("upload.keepTabOpen"), true);

    clearInterval(timer);
    window.removeEventListener("beforeunload", beforeUnloadGuard);
    timer = setInterval(() => {
      if (progress >= 100) {
        finish();
        return;
      }
      setProgress(progress + Math.random() * 12 + 4);
    }, 220);

    window.addEventListener("beforeunload", beforeUnloadGuard);
  }

  function beforeUnloadGuard(event) {
    if (!inFlight) return;
    event.preventDefault();
    event.returnValue = "";
  }

  dropzone?.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropzone.classList.add("is-dragging");
  });
  dropzone?.addEventListener("dragleave", () => dropzone.classList.remove("is-dragging"));
  dropzone?.addEventListener("drop", (event) => {
    event.preventDefault();
    dropzone.classList.remove("is-dragging");
    const picked = event.dataTransfer?.files?.[0];
    if (picked) start(picked);
  });

  document.querySelector("[data-browse]")?.addEventListener("click", () => input?.click());
  input?.addEventListener("change", () => {
    const picked = input.files?.[0];
    if (picked) start(picked);
  });

  document.querySelectorAll("[data-cancel-upload]").forEach((button) =>
    button.addEventListener("click", reset),
  );

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && progress > 0 && progress < 100) reset();
  });

  onLocaleChange(() => {
    applyTranslations(document);
    if (!card.hidden && progress < 100) setStatus(t("upload.keepTabOpen"), true);
  });
}
