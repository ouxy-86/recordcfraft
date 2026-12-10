/* Mind map: nested branches, collapse, zoom, drag-to-pan. */

import { icon } from "./icons.js";
import { fill, t } from "./i18n.js";
import { escapeHtml } from "./app.js";

export function renderMindMap(container, root) {
  if (!container) return;
  if (!root) {
    container.innerHTML = `<p class="empty-state">${t("workspace.mindMapUnavailable")}</p>`;
    return;
  }

  const collapsed = new Set();
  let zoom = 1;
  let pan = { x: 0, y: 0 };
  let drag = null;
  let dragging = false;

  container.innerHTML = `
    <div class="mindmap-view">
      <div class="mindmap-canvas" data-canvas role="application"
        aria-label="${t("mindMap.label")}">
        <div class="mindmap-stage" data-stage></div>
      </div>
      <div class="mindmap-tools">
        <button type="button" data-zoom-out aria-label="${t("mindMap.zoomOut")}">${icon("minus")}</button>
        <span class="mindmap-tools__zoom tabular" data-zoom>100%</span>
        <button type="button" data-zoom-in aria-label="${t("mindMap.zoomIn")}">${icon("plus")}</button>
        <span class="mindmap-tools__rule" aria-hidden="true"></span>
        <button type="button" data-fit aria-label="${t("mindMap.fitToScreen")}">${icon("maximize-2")}</button>
        <button type="button" data-expand aria-label="${t("mindMap.expandAll")}">${icon("rotate-ccw")}</button>
      </div>
      <p class="drag-hint">${icon("mouse-pointer-2")}<span>${t("mindMap.dragToPan")}</span></p>
    </div>`;

  const view = container.querySelector(".mindmap-view");
  const canvas = view.querySelector("[data-canvas]");
  const stage = view.querySelector("[data-stage]");
  const zoomNode = view.querySelector("[data-zoom]");

  function nodeMarkup(node, depth) {
    const isRoot = depth === 0;
    const hasChildren = node.children && node.children.length > 0;
    const open = hasChildren && !collapsed.has(node.id);
    return `
      <div class="mm-branch">
        <div class="mm-node${isRoot ? " mm-node--root" : ""}">
          <span class="mm-node__label">${escapeHtml(node.label)}</span>
          ${
            hasChildren
              ? `<button class="mm-toggle" type="button" data-toggle="${node.id}"
                  aria-expanded="${open}"
                  aria-label="${
                    open
                      ? fill(t("mindMap.collapse"), { label: node.label })
                      : fill(t("mindMap.expand"), { label: node.label })
                  }">
                  ${icon(open ? "minus" : "plus")}
                </button>`
              : ""
          }
        </div>
        ${
          open
            ? `<div class="mm-children">${node.children
                .map(
                  (child) => `<div class="mm-child">${nodeMarkup(child, depth + 1)}</div>`,
                )
                .join("")}</div>`
            : ""
        }
      </div>`;
  }

  function paintTransform() {
    stage.style.transform = `translate(${pan.x}px, calc(-50% + ${pan.y}px)) scale(${zoom})`;
    zoomNode.textContent = `${Math.round(zoom * 100)}%`;
    canvas.classList.toggle("is-dragging", dragging);
  }

  function render() {
    stage.innerHTML = nodeMarkup(root, 0);
    for (const toggle of stage.querySelectorAll("[data-toggle]")) {
      toggle.addEventListener("click", (event) => {
        event.stopPropagation();
        const id = toggle.dataset.toggle;
        if (collapsed.has(id)) collapsed.delete(id);
        else collapsed.add(id);
        render();
      });
    }
    paintTransform();
  }

  function reset() {
    zoom = 1;
    pan = { x: 0, y: 0 };
    paintTransform();
  }

  view.querySelector("[data-zoom-in]").addEventListener("click", () => {
    zoom = Math.min(1.8, Math.round((zoom + 0.1) * 100) / 100);
    paintTransform();
  });
  view.querySelector("[data-zoom-out]").addEventListener("click", () => {
    zoom = Math.max(0.5, Math.round((zoom - 0.1) * 100) / 100);
    paintTransform();
  });
  view.querySelector("[data-fit]").addEventListener("click", reset);
  view.querySelector("[data-expand]").addEventListener("click", () => {
    collapsed.clear();
    render();
    reset();
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button")) return;
    drag = { x: event.clientX, y: event.clientY, px: pan.x, py: pan.y };
    dragging = true;
    canvas.setPointerCapture(event.pointerId);
    paintTransform();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag) return;
    pan = {
      x: drag.px + (event.clientX - drag.x),
      y: drag.py + (event.clientY - drag.y),
    };
    paintTransform();
  });
  const endDrag = () => {
    drag = null;
    dragging = false;
    paintTransform();
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  render();
}
