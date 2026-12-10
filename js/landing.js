/* Landing behaviour: navigation, reversible scroll motion, preview demo. */

import { hydrateIcons } from "./icons.js";
import { mountPreferences } from "./app.js";
import { onLocaleChange, t } from "./i18n.js";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

hydrateIcons();
mountPreferences(document.querySelector("[data-prefs-slot]"), "down");

/* ---------------- navigation ---------------- */

const nav = document.querySelector(".site-nav");
const progress = document.querySelector(".nav-scroll");
const mobileMenu = document.querySelector(".nav-mobile");
const menuToggle = document.querySelector("[data-menu-toggle]");
const topButton = document.querySelector(".back-to-top");

for (const node of document.querySelectorAll("[data-year]")) {
  node.textContent = String(new Date().getFullYear());
}

function onScroll() {
  nav?.classList.toggle("is-scrolled", window.scrollY > 18);
  if (progress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.transform = `scaleX(${reduced ? 1 : ratio})`;
  }
  topButton?.classList.toggle("is-visible", window.scrollY > 700);
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Hero intro words play on load, not on scroll. */
window.addEventListener("load", () => {
  document.querySelectorAll('.hero .words[data-once]').forEach((node) =>
    node.classList.add("is-inview"),
  );
});

if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", t(open ? "common.closeMenu" : "common.openMenu"));
    document.body.classList.toggle("no-scroll", open);
  });
  mobileMenu?.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("no-scroll");
    }),
  );
}

/* back to top */
topButton?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
});

/* ---------------- word rise + reveal ---------------- */

function splitWords(node) {
  const text = node.textContent.trim();
  const gold = (node.dataset.gold || "")
    .split(",")
    .map((word) => word.trim().toLowerCase())
    .filter(Boolean);
  const once = node.dataset.once !== undefined;
  node.textContent = "";
  const fragment = document.createDocumentFragment();
  text.split(/\s+/).forEach((word) => {
    const outer = document.createElement("span");
    outer.className = "word";
    const inner = document.createElement("span");
    const clean = word.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
    if (gold.includes(clean)) inner.className = "gold";
    inner.textContent = word;
    outer.appendChild(inner);
    fragment.appendChild(outer);
  });
  node.classList.add("words");
  node.appendChild(fragment);
  return { once };
}

const words = [...document.querySelectorAll("[data-words]")].map((node) => ({
  node,
  ...splitWords(node),
}));

const revealTargets = [
  ...document.querySelectorAll(".reveal"),
  ...words.map((entry) => entry.node),
];

if (!reduced) {
  document.documentElement.classList.add("js-motion");

  /* Position-based, so it also works while the tab repaints lazily. */
  const checkVisibility = () => {
    for (const node of revealTargets) {
      const once = node.dataset.once !== undefined;
      const rect = node.getBoundingClientRect();
      const visible = rect.top < window.innerHeight * 0.9 && rect.bottom > 0;
      if (visible) node.classList.add("is-inview");
      else if (!once) node.classList.remove("is-inview");
    }
  };

  window.addEventListener("scroll", checkVisibility, { passive: true });
  window.addEventListener("resize", checkVisibility);
  window.addEventListener("load", checkVisibility);
  checkVisibility();
} else {
  revealTargets.forEach((node) => node.classList.add("is-inview"));
}

/* The heading text is translated in place, so rebuild the word wrappers. */
onLocaleChange(() => {
  for (const entry of words) {
    const visible = entry.node.classList.contains("is-inview");
    splitWords(entry.node);
    entry.node.classList.toggle("is-inview", visible);
  }
});

/* ---------------- GSAP scroll scenes ---------------- */

function initScrollScenes() {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger || reduced) return;

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add("js-gsap");

  const wide = () => window.matchMedia("(min-width: 900px)").matches;

  /* hero device tilt + scale */
  const stage = document.querySelector(".hero-stage");
  const tilt = document.querySelector(".hero-device__tilt");
  if (stage && tilt) {
    gsap.fromTo(
      tilt,
      {
        rotationX: () => (wide() ? 24 : 12),
        scale: () => (wide() ? 0.9 : 0.96),
      },
      {
        rotationX: 0,
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: stage,
          start: "top 96%",
          end: "top 18%",
          scrub: true,
        },
      },
    );

    /* No opacity here: if a throttled tab stalls the ticker, the device
       must still be visible. */
    gsap.from(tilt, {
      y: 140,
      duration: 1.3,
      ease: "power3.out",
      delay: 0.15,
    });
  }

  /* hero glow */
  const glow = document.querySelector(".hero-glow");
  if (glow) {
    gsap.fromTo(
      glow,
      { yPercent: 0, scale: 1 },
      {
        yPercent: 30,
        scale: 1.25,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top 96%",
          end: "top 18%",
          scrub: true,
        },
      },
    );
  }

  /* floating cards: outer wrapper follows scroll, inner loops in CSS */
  const cardA = document.querySelector(".float-card-wrap--a");
  const cardB = document.querySelector(".float-card-wrap--b");
  const cardTrigger = {
    trigger: ".hero-stage",
    start: "top 96%",
    end: "top 18%",
    scrub: true,
  };
  if (cardA) {
    gsap.fromTo(
      cardA,
      { y: 0, rotate: 0 },
      { y: -70, rotate: -2, ease: "none", scrollTrigger: cardTrigger },
    );
  }
  if (cardB) {
    gsap.fromTo(
      cardB,
      { y: 0, rotate: 0 },
      { y: -130, rotate: 2, ease: "none", scrollTrigger: cardTrigger },
    );
  }

  /* feature panels */
  document.querySelectorAll(".panel").forEach((panel) => {
    gsap.fromTo(
      panel,
      { scale: 0.96, borderRadius: 36 },
      {
        scale: 1,
        borderRadius: 16,
        ease: "none",
        scrollTrigger: {
          trigger: panel,
          start: "top 92%",
          end: "top 40%",
          scrub: true,
        },
      },
    );
  });

  /* workflow line */
  const stepsLine = document.querySelector(".steps__line");
  if (stepsLine) {
    gsap.fromTo(
      stepsLine,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".steps",
          start: "top 85%",
          end: "bottom 65%",
          scrub: true,
        },
      },
    );
  }

  /* closing CTA */
  const cta = document.querySelector(".cta");
  if (cta) {
    gsap.fromTo(
      cta,
      { scale: 0.9, borderRadius: 44 },
      {
        scale: 1,
        borderRadius: 10,
        ease: "none",
        scrollTrigger: {
          trigger: cta,
          start: "top 98%",
          end: "top 45%",
          scrub: 0.6,
        },
      },
    );
  }

  /* footer wordmark */
  const wordmark = document.querySelector(".footer-wordmark p");
  if (wordmark) {
    gsap.fromTo(
      wordmark,
      { yPercent: 105 },
      {
        yPercent: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".footer-wordmark",
          start: "top bottom",
          end: "bottom bottom",
          scrub: 0.6,
        },
      },
    );
  }

  ScrollTrigger.refresh();
}

if (document.readyState === "complete") initScrollScenes();
else window.addEventListener("load", initScrollScenes);

/* ---------------- workspace preview ---------------- */

const tabs = [...document.querySelectorAll("[data-preview-tab]")];
const panels = [...document.querySelectorAll("[data-preview-panel]")];

function selectTab(key) {
  tabs.forEach((tab) => {
    const active = tab.dataset.previewTab === key;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  panels.forEach((panel) => {
    const match = panel.dataset.previewPanel === key;
    panel.hidden = !match;
    if (match) panel.classList.add("panel-in");
  });
}

tabs.forEach((tab) =>
  tab.addEventListener("click", () => selectTab(tab.dataset.previewTab)),
);

/* preview action checkboxes */
const previewRows = [...document.querySelectorAll(".pv-row")];
const previewBar = document.querySelector(".pv-bar > span");
const previewCount = document.querySelector("[data-preview-count]");

function syncPreviewActions() {
  const done = previewRows.filter((row) => row.classList.contains("is-done")).length;
  if (previewCount) {
    previewCount.textContent = t("preview.progress", { done, total: previewRows.length });
  }
  if (previewBar) previewBar.style.width = `${Math.round((done / previewRows.length) * 100)}%`;
}

previewRows.forEach((row) => {
  const button = row.querySelector("button");
  button?.addEventListener("click", () => {
    row.classList.toggle("is-done");
    button.setAttribute("aria-pressed", String(row.classList.contains("is-done")));
    syncPreviewActions();
  });
});

syncPreviewActions();
window.addEventListener("resize", () => window.ScrollTrigger?.refresh());
