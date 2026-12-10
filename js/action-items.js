/* Action items: optimistic checkbox toggle with progress and counts. */

import { icon } from "./icons.js";
import { fill, onLocaleChange, t } from "./i18n.js";
import { toggleActionItem } from "./api.js";
import { escapeHtml } from "./app.js";

export function renderActionItems(container, noteId, items, onChange = () => {}) {
  if (!container) return;
  let list = (items || []).map((item) => ({ ...item }));

  if (list.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-state__icon">${icon("calendar-days")}</span>
        <p>${t("actions.empty")}</p>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="actions-view">
      <div class="actions-head">
        <h2>${t("actions.title")}</h2>
        <p class="tabular" data-progress-label></p>
      </div>
      <div class="action-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100"
        data-progress-bar>
        <span data-progress-fill style="width:0%"></span>
      </div>
      <ul class="action-list" data-list></ul>
      <p class="actions-done" data-all-done hidden>${t("actions.allDone")}</p>
    </div>`;

  const view = container.querySelector(".actions-view");
  const listNode = view.querySelector("[data-list]");
  const progressLabel = view.querySelector("[data-progress-label]");
  const progressBar = view.querySelector("[data-progress-bar]");
  const progressFill = view.querySelector("[data-progress-fill]");
  const allDone = view.querySelector("[data-all-done]");

  function paint() {
    view.querySelector(".actions-head h2").textContent = t("actions.title");
    allDone.textContent = t("actions.allDone");
    const done = list.filter((item) => item.is_completed).length;
    const percent = list.length ? Math.round((done / list.length) * 100) : 0;
    const label = fill(t("actions.progressLabel"), { done, total: list.length });
    progressLabel.textContent = label;
    progressBar.setAttribute("aria-valuenow", String(percent));
    progressBar.setAttribute("aria-label", label);
    progressFill.style.width = `${percent}%`;
    allDone.hidden = done !== list.length;

    listNode.innerHTML = list
      .map(
        (item) => `
        <li>
          <label class="action-item${item.is_completed ? " is-done" : ""}" data-id="${item.id}">
            <input class="checkbox" type="checkbox" ${item.is_completed ? "checked" : ""}
              aria-label="${escapeHtml(item.task)}" />
            <span class="action-item__body">
              <span class="action-task">${escapeHtml(item.task)}</span>
              ${
                item.assignee || item.due_date || item.is_completed
                  ? `<span class="chips">
                      ${
                        item.assignee
                          ? `<span class="chip" title="${t("actions.assignee")}: ${escapeHtml(item.assignee)}">
                              ${icon("user")}${escapeHtml(item.assignee)}
                            </span>`
                          : ""
                      }
                      ${
                        item.due_date
                          ? `<span class="chip tabular" title="${t("actions.dueDate")}: ${escapeHtml(item.due_date)}">
                              ${icon("calendar-days")}${escapeHtml(item.due_date)}
                            </span>`
                          : ""
                      }
                      <span class="chip ${item.is_completed ? "chip--done" : "chip--pending"}">
                        ${item.is_completed ? t("actions.completed") : t("actions.pending")}
                      </span>
                    </span>`
                  : ""
              }
            </span>
          </label>
        </li>`,
      )
      .join("");

    for (const checkbox of listNode.querySelectorAll(".checkbox")) {
      checkbox.addEventListener("change", () => {
        const row = checkbox.closest("[data-id]");
        const id = row.dataset.id;
        const current = list.find((item) => item.id === id);
        if (!current) return;
        current.is_completed = !current.is_completed;
        paint();
        toggleActionItem(noteId, id);
        onChange(list);
      });
    }

    onChange(list);
  }

  paint();

  onLocaleChange(() => {
    if (document.body.contains(view)) paint();
  });
}
