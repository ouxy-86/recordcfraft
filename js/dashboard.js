/* Dashboard: guarded shell, greeting, upload view. */

import { hydrateIcons } from "./icons.js";
import { mountShell, refreshShellNotes } from "./app.js";
import { requireSession } from "./api.js";
import { fill, onLocaleChange, t } from "./i18n.js";
import { initUpload } from "./upload.js";

const session = requireSession();

if (session) {
  hydrateIcons();
  mountShell({ session });
  initUpload();

  const greeting = document.querySelector("[data-greeting]");
  const setName = () => {
    if (greeting) greeting.textContent = fill(t("upload.greeting"), { name: session.name });
    document.title = `${t("common.appName")} — Dashboard`;
  };
  setName();
  onLocaleChange(() => {
    setName();
    refreshShellNotes();
  });
}
