/* Theme: light by default, dark stored in localStorage under "rc-theme". */

const KEY = "rc-theme";
const listeners = new Set();

function storedTheme() {
  try {
    const value = localStorage.getItem(KEY);
    if (value === "light" || value === "dark") return value;
  } catch {}
  return "light";
}

export const theme = { current: storedTheme() };

export function applyTheme() {
  const dark = theme.current === "dark";
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", dark ? "#0b1715" : "#f5f3eb");
}

export function setTheme(next) {
  if (next !== "light" && next !== "dark") return;
  theme.current = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {}
  applyTheme();
  listeners.forEach((fn) => fn(next));
}

export function toggleTheme() {
  setTheme(theme.current === "dark" ? "light" : "dark");
}

export function onThemeChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/* Apply before first paint of the body to avoid a flash. */
applyTheme();
