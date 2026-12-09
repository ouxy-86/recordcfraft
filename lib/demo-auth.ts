export const DEMO_COOKIE = "rc_session";
export const DEMO_NAME_COOKIE = "rc_name";

/** Cookie berisi email demo. Hanya untuk pengembangan lokal. */
export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

/** Rapikan nama: hanya spasi tunggal, maksimal 40 karakter. */
export function normalizeName(name: string) {
  return name.trim().replace(/\s+/g, " ").slice(0, 40);
}

/** Baca nilai cookie tanpa error bila nilainya bukan URI-encoded. */
export function readCookie(value: string | undefined) {
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
