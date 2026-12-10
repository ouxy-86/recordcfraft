/* Demo login: email → 6-digit code → name. Local session only. */

import { hydrateIcons } from "./icons.js";
import { mountPreferences, toast } from "./app.js";
import { getSession, signIn } from "./api.js";
import { applyTranslations, fill, onLocaleChange, t } from "./i18n.js";

hydrateIcons();
mountPreferences(document.querySelector("[data-prefs-slot]"), "down");

const params = new URLSearchParams(location.search);
const nextParam = params.get("next");
const nextUrl =
  nextParam && /^[a-z0-9._-]+\.html(\?.*)?$/i.test(nextParam)
    ? nextParam
    : "dashboard.html";

if (getSession()) location.replace(nextUrl);

const forms = {
  email: document.querySelector('[data-stage="email"]'),
  code: document.querySelector('[data-stage="code"]'),
  name: document.querySelector('[data-stage="name"]'),
};
const dots = [...document.querySelectorAll("[data-step-dot]")];
const countdownNode = document.querySelector("[data-countdown]");
const codeHint = document.querySelector("[data-code-hint]");
const nameHint = document.getElementById("name-hint");
const emailInput = document.getElementById("email");
const nameInput = document.getElementById("name");
const otpInputs = [...document.querySelectorAll("[data-otp]")];
const emailError = document.getElementById("email-error");
const otpError = document.getElementById("otp-error");
const nameError = document.getElementById("name-error");
const emailSubmit = document.querySelector("[data-email-submit]");
const nameSubmit = document.querySelector("[data-name-submit]");

let stage = "email";
let email = "";
let seconds = 42;
let timer = null;

function showStage(next) {
  stage = next;
  for (const [key, form] of Object.entries(forms)) form.hidden = key !== next;
  const index = { email: 1, code: 2, name: 3 }[next];
  dots.forEach((dot, i) => dot.classList.toggle("is-on", i < index));
  if (next === "code") {
    codeHint.textContent = fill(t("login.codeStageHint"), { email });
    startCountdown();
    setTimeout(() => otpInputs[0]?.focus(), 60);
  }
  if (next === "name") {
    updateNameHint();
    setTimeout(() => nameInput?.focus(), 60);
  }
}

function startCountdown() {
  clearInterval(timer);
  seconds = 42;
  if (countdownNode) countdownNode.textContent = `${seconds}s`;
  timer = setInterval(() => {
    seconds = Math.max(0, seconds - 1);
    if (!countdownNode) return;
    if (seconds > 0) {
      countdownNode.textContent = `${String(seconds).padStart(2, "0")}s`;
    } else {
      clearInterval(timer);
      countdownNode.innerHTML = `<button type="button" class="link" data-resend>${t("login.resend")}</button>`;
    }
  }, 1000);
}

function updateNameHint() {
  if (!nameHint) return;
  nameHint.textContent = fill(t("login.nameHint"), {
    name: nameInput.value.trim() || "Andi",
  });
}

function clearError(node) {
  if (node) {
    node.hidden = true;
    node.textContent = "";
  }
}

forms.email.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = emailInput.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
    emailError.textContent = t("login.invalidEmail");
    emailError.hidden = false;
    emailInput.focus();
    return;
  }
  clearError(emailError);
  email = value;
  emailSubmit.textContent = t("login.sending");
  setTimeout(() => {
    emailSubmit.textContent = t("login.sendLink");
    showStage("code");
  }, 450);
});

emailInput.addEventListener("input", () => clearError(emailError));

otpInputs.forEach((input, index) => {
  input.addEventListener("input", () => {
    const digits = input.value.replace(/\D/g, "");
    input.value = "";
    if (!digits) return;
    [...digits].slice(0, 6 - index).forEach((digit, offset) => {
      if (otpInputs[index + offset]) otpInputs[index + offset].value = digit;
    });
    const next = Math.min(index + digits.length, 5);
    otpInputs[next].focus();
    otpInputs[next].select?.();
    clearError(otpError);
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Backspace" && !input.value && index > 0) {
      otpInputs[index - 1].focus();
    }
  });
});

forms.code.addEventListener("submit", (event) => {
  event.preventDefault();
  const code = otpInputs.map((input) => input.value).join("");
  if (code.length !== 6) {
    otpError.textContent = t("login.invalidCode");
    otpError.hidden = false;
    return;
  }
  clearError(otpError);
  showStage("name");
});

forms.code.addEventListener("click", (event) => {
  if (event.target.closest("[data-resend]")) startCountdown();
});

document.querySelector("[data-change-email]").addEventListener("click", () => {
  otpInputs.forEach((input) => (input.value = ""));
  clearInterval(timer);
  showStage("email");
  emailInput.focus();
});

document.querySelector("[data-back-code]").addEventListener("click", () => showStage("code"));

nameInput.addEventListener("input", () => {
  updateNameHint();
  clearError(nameError);
});

forms.name.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim().replace(/\s+/g, " ");
  if (name.length < 2) {
    nameError.textContent = t("login.invalidName");
    nameError.hidden = false;
    return;
  }
  clearError(nameError);
  nameSubmit.textContent = t("login.creatingWorkspace");
  setTimeout(() => {
    signIn({ email, name });
    location.replace(nextUrl);
  }, 420);
});

onLocaleChange(() => {
  applyTranslations(document);
  if (stage === "code") codeHint.textContent = fill(t("login.codeStageHint"), { email });
  if (stage === "name") updateNameHint();
  const resend = document.querySelector("[data-resend]");
  if (resend) resend.textContent = t("login.resend");
  document.title = `${t("login.emailStageTitle")} — recordcfraft`;
});

showStage("email");

/* Keep the URL useful: signing in again lands on the requested page. */
if (params.get("next")) {
  document.querySelectorAll('a[href="dashboard.html"]').forEach((link) => {
    if (link.dataset.logout === undefined) link.href = nextUrl;
  });
}
