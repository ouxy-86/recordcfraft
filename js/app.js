/* Shared UI: preferences, profile menu, app shell, toast.
   Generated markup carries data-i18n keys, so a locale change updates
   every label in place without reloading the page. */

import { icon, hydrateIcons } from "./icons.js";
import {
  applyInitialLocale,
  applyTranslations,
  formatDuration,
  formatRelative,
  locale,
  onLocaleChange,
  setLocale,
  t,
} from "./i18n.js";
import { onThemeChange, setTheme, theme } from "./theme.js";
import { getNotes, setNotePinned, signOut } from "./api.js";

applyInitialLocale();

/* ---------------- toast ---------------- */

let toastTimer = null;

export function toast(message) {
  let node = document.querySelector(".toast");
  if (!node) {
    node = document.createElement("div");
    node.className = "toast";
    node.setAttribute("role", "status");
    node.setAttribute("aria-live", "polite");
    document.body.appendChild(node);
  }
  node.textContent = message;
  node.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove("is-visible"), 2400);
}

/* ---------------- helpers ---------------- */

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

const prefsRoots = new Set();

function closeMenus(except = null) {
  for (const root of prefsRoots) {
    if (root === except) continue;
    for (const panel of root.querySelectorAll(".pop__panel")) panel.hidden = true;
    for (const btn of root.querySelectorAll('[aria-haspopup="menu"]')) {
      btn.setAttribute("aria-expanded", "false");
    }
  }
  for (const root of document.querySelectorAll("[data-profile-root]")) {
    if (root === except) continue;
    for (const panel of root.querySelectorAll(".pop__panel")) panel.hidden = true;
    for (const btn of root.querySelectorAll('[aria-haspopup="menu"]')) {
      btn.setAttribute("aria-expanded", "false");
    }
  }
}

function syncPreferences(root) {
  const button = root.querySelector(".preferences-btn");
  const label = root.querySelector(".preferences-btn .label");
  if (!button || !label) return;
  const dark = theme.current === "dark";
  label.textContent = `${locale.current === "en" ? "EN" : "ID"} · ${
    dark ? t("common.darkShort") : t("common.lightShort")
  }`;
  button.setAttribute(
    "aria-label",
    `${t("common.showPreferences")}: ${
      locale.current === "id" ? t("common.indonesian") : t("common.english")
    }, ${dark ? t("common.darkMode") : t("common.lightMode")}`,
  );
  for (const option of root.querySelectorAll("[data-locale]")) {
    const active = option.dataset.locale === locale.current;
    option.setAttribute("aria-checked", String(active));
    option.classList.toggle("is-active", active);
    const mark = option.querySelector("[data-check]");
    if (active && !mark) {
      option.insertAdjacentHTML("beforeend", icon("check"));
      option.lastElementChild.dataset.check = "1";
    } else if (!active && mark) mark.remove();
  }
  for (const option of root.querySelectorAll("[data-theme]")) {
    const active = option.dataset.theme === theme.current;
    option.setAttribute("aria-checked", String(active));
    option.classList.toggle("is-active", active);
    const mark = option.querySelector("[data-check]");
    if (active && !mark) {
      option.insertAdjacentHTML("beforeend", icon("check"));
      option.lastElementChild.dataset.check = "1";
    } else if (!active && mark) mark.remove();
  }
}

export function mountPreferences(container, placement = "up") {
  if (!container) return;
  container.dataset.prefsRoot = "1";
  container.innerHTML = `
    <div class="pop">
      <button type="button" class="preferences-btn" aria-haspopup="menu" aria-expanded="false">
        ${icon("languages")}
        <span class="label"></span>
        ${icon("chevron-down", "chev")}
      </button>
      <div class="pop__panel pop__panel--${placement}" role="menu" hidden
        aria-label="${t("common.preferences")}">
        <p class="pop__label" data-i18n="common.language">${t("common.language")}</p>
        <button type="button" class="menu-option" role="menuitemradio" data-locale="id" aria-checked="false">
          <span class="menu-option__text" data-i18n="common.indonesian">${t("common.indonesian")}</span>
        </button>
        <button type="button" class="menu-option" role="menuitemradio" data-locale="en" aria-checked="false">
          <span class="menu-option__text" data-i18n="common.english">${t("common.english")}</span>
        </button>
        <div class="pop__rule" aria-hidden="true"></div>
        <p class="pop__label" data-i18n="common.theme">${t("common.theme")}</p>
        <button type="button" class="menu-option" role="menuitemradio" data-theme="light" aria-checked="false">
          <span class="menu-option__lead">${icon("sun")}<span class="menu-option__text" data-i18n="common.lightMode">${t("common.lightMode")}</span></span>
        </button>
        <button type="button" class="menu-option" role="menuitemradio" data-theme="dark" aria-checked="false">
          <span class="menu-option__lead">${icon("moon")}<span class="menu-option__text" data-i18n="common.darkMode">${t("common.darkMode")}</span></span>
        </button>
      </div>
    </div>`;
  prefsRoots.add(container);
  syncPreferences(container);
}

/* ---------------- profile menu ---------------- */

export function mountProfile(container, { name, email, placement = "up" }) {
  if (!container) return;
  const tooltip = name || email;
  container.dataset.profileRoot = "1";
  container.innerHTML = `
    <div class="pop">
      <button type="button" class="avatar-btn" aria-haspopup="menu" aria-expanded="false"
        aria-label="${escapeHtml(tooltip)}" title="${escapeHtml(tooltip)}">
        ${icon("user-round")}
      </button>
      <div class="pop__panel profile-panel pop__panel--${placement}" role="menu" hidden
        aria-label="${t("sidebar.profileMenu")}">
        <div class="profile-panel__id">
          <p class="profile-panel__name">${escapeHtml(name || t("common.user"))}</p>
          <p class="profile-panel__email">${escapeHtml(email)}</p>
        </div>
        <div class="pop__rule" aria-hidden="true"></div>
        <button type="button" class="profile-panel__item" role="menuitem" data-account>
          ${icon("settings")}<span class="menu-option__text" data-i18n="sidebar.accountSettings">${t("sidebar.accountSettings")}</span>
        </button>
        <a class="profile-panel__item" role="menuitem" href="plan-billing.html">
          ${icon("credit-card")}
          <span class="menu-option__text">Plan &amp; Billing</span>
          <span class="profile-panel__badge">New</span>
        </a>
        <a class="profile-panel__item" role="menuitem" href="login.html" data-logout>
          ${icon("log-out")}<span class="menu-option__text" data-i18n="sidebar.logout">${t("sidebar.logout")}</span>
        </a>
      </div>
    </div>`;
}

/* One set of global listeners for every menu on the page. */
document.addEventListener("click", (event) => {
  const prefsButton = event.target.closest(".preferences-btn");
  if (prefsButton) {
    const root = prefsButton.closest("[data-prefs-root]");
    const panel = root?.querySelector(".pop__panel");
    const willOpen = panel?.hidden;
    closeMenus(willOpen ? root : null);
    if (panel) panel.hidden = !willOpen;
    prefsButton.setAttribute("aria-expanded", String(!!willOpen));
    return;
  }

  const localeOption = event.target.closest("[data-locale]");
  if (localeOption) {
    setLocale(localeOption.dataset.locale);
    closeMenus();
    return;
  }

  const themeOption = event.target.closest("[data-theme]");
  if (themeOption) {
    setTheme(themeOption.dataset.theme);
    closeMenus();
    return;
  }

  const avatar = event.target.closest(".avatar-btn");
  if (avatar) {
    const root = avatar.closest("[data-profile-root]");
    const panel = root?.querySelector(".pop__panel");
    const willOpen = panel?.hidden;
    closeMenus();
    if (panel) panel.hidden = !willOpen;
    avatar.setAttribute("aria-expanded", String(!!willOpen));
    return;
  }

  if (event.target.closest("[data-account]")) {
    closeMenus();
    return;
  }

  const logout = event.target.closest("[data-logout]");
  if (logout) {
    event.preventDefault();
    signOut();
    location.href = "login.html";
  }
});

document.addEventListener("mousedown", (event) => {
  for (const root of prefsRoots) {
    const panel = root.querySelector(".pop__panel");
    if (panel && !panel.hidden && !root.contains(event.target)) {
      panel.hidden = true;
      root.querySelector(".preferences-btn")?.setAttribute("aria-expanded", "false");
    }
  }
  for (const root of document.querySelectorAll("[data-profile-root]")) {
    const panel = root.querySelector(".pop__panel");
    if (panel && !panel.hidden && !root.contains(event.target)) {
      panel.hidden = true;
      root.querySelector(".avatar-btn")?.setAttribute("aria-expanded", "false");
    }
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeMenus();
  for (const root of document.querySelectorAll("[data-profile-root]")) {
    const panel = root.querySelector(".pop__panel");
    if (panel && !panel.hidden) {
      panel.hidden = true;
      root.querySelector(".avatar-btn")?.setAttribute("aria-expanded", "false");
      root.querySelector(".avatar-btn")?.focus();
    }
  }
});

onLocaleChange(() => {
  applyTranslations(document);
  for (const root of prefsRoots) syncPreferences(root);
});
onThemeChange(() => {
  for (const root of prefsRoots) syncPreferences(root);
});

/* ---------------- app shell ---------------- */

let shellState = null;

function statusBadge(status) {
  if (status === "completed") return "";
  const processing = ["uploading", "transcribing", "analyzing"].includes(status);
  if (processing) {
    return `<span class="status-badge"><span class="status-dot"></span>${t(
      "status.processingCompact",
    )}</span>`;
  }
  return `<span class="status-badge status-badge--failed">${icon(
    "alert-triangle",
  )}${t("status.failed")}</span>`;
}

function notesListMarkup(activeId) {
  const notes = getNotes();
  const pinnedNotes = notes
    .filter((note) => note.is_pinned)
    .sort(
      (a, b) =>
        (Date.parse(b.pinned_at || "") || 0) -
          (Date.parse(a.pinned_at || "") || 0) ||
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  const regularNotes = notes.filter((note) => !note.is_pinned);

  const noteItemsMarkup = (items) => `<ul class="notes-list">${items
    .map((note) => {
      const active = note.id === activeId;
      const pinLabelKey = note.is_pinned ? "sidebar.unpinNote" : "sidebar.pinNote";
      const pinLabel = t(pinLabelKey);
      const meta = [`<span>${formatRelative(note.created_at)}</span>`];
      if (note.duration_seconds > 0) {
        meta.push(
          `<span aria-hidden="true">·</span><span>${formatDuration(note.duration_seconds)}</span>`,
        );
      }
      return `<li class="notes-list__item">
        <a class="note-item${active ? " is-active" : ""}" href="note.html?id=${encodeURIComponent(
          note.id,
        )}" ${active ? 'aria-current="page"' : ""}>
          <span class="note-item__row">
            <span class="note-item__title">${escapeHtml(note.title)}</span>
            ${statusBadge(note.status)}
          </span>
          <span class="note-item__meta tabular">${meta.join("")}</span>
        </a>
        <button class="note-pin${note.is_pinned ? " is-pinned" : ""}" type="button"
          data-pin-note data-note-id="${escapeHtml(note.id)}"
          aria-pressed="${note.is_pinned}" aria-label="${escapeHtml(pinLabel)}"
          title="${escapeHtml(pinLabel)}"
          data-i18n-attr="aria-label:${pinLabelKey};title:${pinLabelKey}">
          ${icon("pin")}
        </button>
      </li>`;
    })
    .join("")}</ul>`;

  const pinnedSection = pinnedNotes.length
    ? `<section class="notes-group">
        <div class="notes-group__head">
          <h2 data-i18n="sidebar.pinned">${t("sidebar.pinned")}</h2>
        </div>
        ${noteItemsMarkup(pinnedNotes)}
      </section>`
    : "";
  const emptyState =
    notes.length === 0
      ? `<p class="notes-empty" data-i18n="sidebar.empty">${t("sidebar.empty")}</p>`
      : "";

  return `${pinnedSection}
    <section class="notes-group">
      <div class="notes-group__head">
        <h2 data-i18n="sidebar.notes">${t("sidebar.notes")}</h2>
        <span class="tabular">${regularNotes.length}</span>
      </div>
      ${regularNotes.length ? noteItemsMarkup(regularNotes) : emptyState}
    </section>`;
}

function brandMarkup() {
  return `<a class="sidebar__brand" href="dashboard.html">
    <span class="brand__mark">${icon("audio-lines")}</span>${t("common.appName")}
  </a>`;
}

function shellBodyMarkup(activeId) {
  return `
    <div class="sidebar__top">
      ${brandMarkup()}
      <a class="sidebar__new" href="dashboard.html">
        ${icon("plus")}<span data-i18n="sidebar.newNote">${t("sidebar.newNote")}</span>
      </a>
    </div>
    <div class="sidebar__scroll">
      <nav aria-label="${t("sidebar.notesList")}">
        ${notesListMarkup(activeId)}
      </nav>
    </div>
    <div class="sidebar__footer">
      <div class="sidebar__footer-row">
        <span data-profile-slot></span>
        <span class="sidebar__prefs" data-prefs-slot></span>
        <a class="icon-btn icon-btn--round" href="login.html" data-logout
          aria-label="${t("sidebar.logout")}" title="${t("sidebar.logout")}">
          ${icon("log-out")}
        </a>
      </div>
    </div>`;
}

function renderShell() {
  if (!shellState) return;
  const { session, activeId } = shellState;
  const aside = document.querySelector("[data-sidebar]");
  if (aside) {
    aside.innerHTML = `<div class="sidebar__inner">${shellBodyMarkup(activeId)}</div>`;
    mountProfile(aside.querySelector("[data-profile-slot]"), {
      name: session.name,
      email: session.email,
      placement: "up",
    });
    mountPreferences(aside.querySelector("[data-prefs-slot]"), "up");
  }
  const drawer = document.querySelector("[data-drawer]");
  if (drawer) {
    drawer.innerHTML = `
      <button type="button" class="drawer__scrim" data-close-menu
        aria-label="${t("common.closeMenu")}"></button>
      <div class="drawer__panel" role="dialog" aria-modal="true"
        aria-label="${t("common.openMenu")}">
        <div class="drawer__head">
          ${brandMarkup()}
          <button type="button" class="icon-btn" data-close-menu
            aria-label="${t("common.closeMenu")}">${icon("x")}</button>
        </div>
        <div class="drawer__body">${shellBodyMarkup(activeId)}</div>
      </div>`;
    mountProfile(drawer.querySelector("[data-profile-slot]"), {
      name: session.name,
      email: session.email,
      placement: "up",
    });
    mountPreferences(drawer.querySelector("[data-prefs-slot]"), "up");
    drawer.hidden = true;
  }
  const mobileHeader = document.querySelector("[data-mobile-header]");
  if (mobileHeader) {
    mountPreferences(mobileHeader.querySelector("[data-prefs-slot]"), "down");
    mountProfile(mobileHeader.querySelector("[data-profile-slot]"), {
      name: session.name,
      email: session.email,
      placement: "down",
    });
  }
  document.querySelectorAll("[data-prefs-root]").forEach(syncPreferences);
  hydrateIcons(document);
}

function setDrawer(open) {
  const drawer = document.querySelector("[data-drawer]");
  const trigger = document.querySelector("[data-open-menu]");
  if (!drawer) return;
  if (open) {
    drawer.hidden = false;
    void drawer.offsetWidth;
    drawer.classList.add("is-open");
  } else {
    drawer.classList.remove("is-open");
    setTimeout(() => {
      if (!drawer.classList.contains("is-open")) drawer.hidden = true;
    }, 220);
  }
  trigger?.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("no-scroll", open);
}

document.addEventListener("click", (event) => {
  const pinButton = event.target.closest("[data-pin-note]");
  if (pinButton) {
    event.preventDefault();
    event.stopPropagation();
    const drawerWasOpen = Boolean(
      pinButton.closest("[data-drawer]")?.classList.contains("is-open"),
    );
    const shouldPin = pinButton.getAttribute("aria-pressed") !== "true";
    try {
      const updatedNote = setNotePinned(pinButton.dataset.noteId, shouldPin);
      if (!updatedNote) throw new Error("The note to pin no longer exists.");
      refreshShellNotes();
      if (drawerWasOpen) setDrawer(true);
    } catch (error) {
      console.error("Could not update note pin state.", error);
      toast(t("sidebar.pinFailed"));
    }
    return;
  }
  if (event.target.closest("[data-open-menu]")) {
    setDrawer(true);
    return;
  }
  if (event.target.closest("[data-close-menu]")) {
    setDrawer(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    const drawer = document.querySelector("[data-drawer].is-open");
    if (drawer) {
      setDrawer(false);
      document.querySelector("[data-open-menu]")?.focus();
    }
  }
});

export function mountShell({ session, activeId = null }) {
  shellState = { session, activeId };
  renderShell();
}

export function refreshShellNotes(activeId) {
  if (activeId) shellState.activeId = activeId;
  renderShell();
}
