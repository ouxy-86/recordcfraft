/*
 * Plan & Billing page enhancement.
 * - Uses the document <html lang="..."> value set by the existing language system.
 * - Does not fabricate subscription, payment, invoice, or usage data.
 * - Reads profile identity from common existing DOM/localStorage hints when available.
 */

import { hydrateIcons } from "./icons.js";

hydrateIcons(document);

const billingTranslations = {
  id: {
    "breadcrumb.dashboard": "Dashboard",
    "breadcrumb.current": "Plan & Billing",
    "actions.backDashboard": "Kembali ke dashboard",
    "page.eyebrow": "AKUN",
    "page.title": "Plan & Billing",
    "page.description": "Kelola paket, penggunaan, dan informasi penagihan akun Anda.",
    "status.notConfigured": "Billing belum dikonfigurasi",
    "plan.currentLabel": "PAKET SAAT INI",
    "plan.notConfigured": "Belum ada paket aktif",
    "plan.notConfiguredDescription": "Detail paket akan ditampilkan di sini setelah sistem langganan dikonfigurasi.",
    "plan.billingCycle": "Siklus penagihan",
    "plan.nextBilling": "Tagihan berikutnya",
    "actions.changePlan": "Ubah paket",
    "plan.actionsUnavailable": "Tersedia setelah billing diaktifkan.",
    "account.title": "AKUN",
    "account.billingDetails": "Informasi akun",
    "account.description": "Informasi akun yang digunakan untuk pengelolaan layanan.",
    "account.manage": "Kelola pengaturan akun",
    "common.notAvailable": "Belum tersedia",
    "usage.eyebrow": "AKTIVITAS",
    "usage.title": "Ringkasan penggunaan",
    "usage.description": "Pantau penggunaan layanan pada akun Anda.",
    "usage.meetings": "Rekaman meeting",
    "usage.storage": "Penyimpanan audio",
    "usage.aiProcessing": "Pemrosesan AI",
    "usage.awaitingIntegration": "Menunggu integrasi data penggunaan",
    "payment.eyebrow": "PEMBAYARAN",
    "payment.title": "Metode pembayaran",
    "payment.description": "Metode pembayaran yang tersimpan untuk tagihan akun.",
    "payment.none": "Belum ada metode pembayaran",
    "payment.noneDescription": "Metode pembayaran akan muncul setelah penyedia pembayaran dihubungkan.",
    "payment.add": "Tambah metode pembayaran",
    "plans.eyebrow": "LANGGANAN",
    "plans.title": "Pilihan paket",
    "plans.description": "Informasi paket dan harga akan tersedia setelah katalog paket ditetapkan.",
    "plans.none": "Katalog paket belum tersedia",
    "plans.noneDescription": "Belum ada harga atau batas penggunaan yang ditampilkan.",
    "plans.adminNote": "Paket akan ditampilkan setelah konfigurasi produk selesai.",
    "history.eyebrow": "CATATAN",
    "history.title": "Riwayat tagihan",
    "history.description": "Lihat transaksi dan invoice akun Anda.",
    "history.downloadAll": "Unduh semua invoice",
    "history.emptyTitle": "Belum ada riwayat tagihan",
    "history.emptyDescription": "Riwayat transaksi dan invoice akan muncul di sini setelah sistem billing aktif.",
    "footer.note": "Halaman ini menampilkan status antarmuka. Informasi pembayaran, paket, dan penggunaan belum terhubung ke layanan billing."
  },
  en: {
    "breadcrumb.dashboard": "Dashboard",
    "breadcrumb.current": "Plan & Billing",
    "actions.backDashboard": "Back to dashboard",
    "page.eyebrow": "ACCOUNT",
    "page.title": "Plan & Billing",
    "page.description": "Manage your plan, usage, and account billing information.",
    "status.notConfigured": "Billing not configured",
    "plan.currentLabel": "CURRENT PLAN",
    "plan.notConfigured": "No active plan",
    "plan.notConfiguredDescription": "Your plan details will appear here once subscriptions are configured.",
    "plan.billingCycle": "Billing cycle",
    "plan.nextBilling": "Next billing date",
    "actions.changePlan": "Change plan",
    "plan.actionsUnavailable": "Available after billing is enabled.",
    "account.title": "ACCOUNT",
    "account.billingDetails": "Account information",
    "account.description": "Account information used to manage your service.",
    "account.manage": "Manage account settings",
    "common.notAvailable": "Not available yet",
    "usage.eyebrow": "ACTIVITY",
    "usage.title": "Usage overview",
    "usage.description": "Monitor service usage for your account.",
    "usage.meetings": "Meeting recordings",
    "usage.storage": "Audio storage",
    "usage.aiProcessing": "AI processing",
    "usage.awaitingIntegration": "Waiting for usage data integration",
    "payment.eyebrow": "PAYMENT",
    "payment.title": "Payment method",
    "payment.description": "Payment method saved for account billing.",
    "payment.none": "No payment method added",
    "payment.noneDescription": "Payment methods will appear after a payment provider is connected.",
    "payment.add": "Add payment method",
    "plans.eyebrow": "SUBSCRIPTION",
    "plans.title": "Available plans",
    "plans.description": "Plan details and prices will appear after the plan catalog is configured.",
    "plans.none": "Plan catalog is not available",
    "plans.noneDescription": "No prices or usage limits are displayed yet.",
    "plans.adminNote": "Plans will appear after product configuration is complete.",
    "history.eyebrow": "RECORDS",
    "history.title": "Billing history",
    "history.description": "View your account transactions and invoices.",
    "history.downloadAll": "Download all invoices",
    "history.emptyTitle": "No billing history yet",
    "history.emptyDescription": "Transactions and invoices will appear here once billing is enabled.",
    "footer.note": "This page currently displays interface status only. Payment, plan, and usage information are not connected to a billing service."
  }
};

function getBillingLanguage() {
  const htmlLanguage = (document.documentElement.lang || "id").toLowerCase();
  return htmlLanguage.startsWith("en") ? "en" : "id";
}

function applyBillingTranslations() {
  const language = getBillingLanguage();
  const dictionary = billingTranslations[language];

  document.querySelectorAll("[data-billing-i18n]").forEach((element) => {
    const key = element.getAttribute("data-billing-i18n");
    if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
      element.textContent = dictionary[key];
    }
  });

  document.title = language === "en"
    ? "Plan & Billing — recordcfraft"
    : "Plan & Billing — recordcfraft";
}

function applyAccountIdentity() {
  const nameTarget = document.querySelector("[data-account-name]");
  const emailTarget = document.querySelector("[data-account-email]");
  if (!nameTarget || !emailTarget) return;

  // Prefer the visible identity already rendered by the shared profile component.
  const profileName = document.querySelector("[data-profile-name]");
  const profileEmail = document.querySelector("[data-profile-email]");
  if (profileName?.textContent?.trim()) nameTarget.textContent = profileName.textContent.trim();
  if (profileEmail?.textContent?.trim()) emailTarget.textContent = profileEmail.textContent.trim();

  // Optional local profile values used by some project versions. No credentials are read.
  try {
    const storedName = localStorage.getItem("rc-user-name");
    const storedEmail = localStorage.getItem("rc-user-email");
    if (storedName) nameTarget.textContent = storedName;
    if (storedEmail) emailTarget.textContent = storedEmail;
  } catch (error) {
    // Private browsing settings may block localStorage; keep safe fallback labels.
  }
}

applyBillingTranslations();
applyAccountIdentity();

// The existing language selector may update <html lang> without reloading the page.
const languageObserver = new MutationObserver((mutations) => {
  if (mutations.some((mutation) => mutation.attributeName === "lang")) {
    applyBillingTranslations();
  }
});
languageObserver.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["lang"]
});

// Profile UI can be injected after this module executes, so retry identity lookup briefly
// when the shared dashboard shell changes. This observer is disconnected on page unload.
const shellObserver = new MutationObserver(() => applyAccountIdentity());
shellObserver.observe(document.body, { childList: true, subtree: true });
window.addEventListener("pagehide", () => {
  languageObserver.disconnect();
  shellObserver.disconnect();
}, { once: true });
