// Batas sesi panel admin. Dipakai middleware (server) dan IdleLogout (browser).
export const IDLE_LIMIT_MS = 60 * 60 * 1000 // logout setelah 60 menit tanpa aktivitas
export const MAX_SESSION_MS = 24 * 60 * 60 * 1000 // wajib login ulang setelah 24 jam

// Cookie httpOnly berisi "<waktu login>.<aktivitas terakhir>" dalam milidetik
export const ACTIVITY_COOKIE = "admin_activity"
export const ACTIVITY_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_SESSION_MS / 1000,
} as const

export const activityCookie = (startedAt: number, now: number) => `${startedAt}.${now}`

export type SessionEndReason = "expired" | "idle"

/** Alasan sesi harus diakhiri, atau waktu login bila sesi masih berlaku. */
export function checkSession(amr: unknown, cookie: string | undefined, now: number): SessionEndReason | { startedAt: number } {
  const [startedAt, lastActive] = (cookie ?? "").split(".").map((part) => (part ? Number(part) : NaN))
  // cookie hilang atau rusak: tidak bisa membuktikan aktivitas, jadi wajib login ulang
  if (!Number.isFinite(startedAt) || !Number.isFinite(lastActive)) return "idle"

  // amr di JWT Supabase mencatat waktu login asli (detik) dan ditandatangani server,
  // jadi batas 24 jam tetap berlaku walau cookie di atas diubah dari browser
  const logins = Array.isArray(amr)
    ? amr.map((entry) => Number(entry?.timestamp) * 1000).filter(Number.isFinite)
    : []
  if (now - Math.min(startedAt, ...logins) > MAX_SESSION_MS) return "expired"
  if (now - lastActive > IDLE_LIMIT_MS) return "idle"
  return { startedAt }
}

/** ADMIN_EMAILS (dipisah koma) membatasi siapa yang boleh masuk. Bila kosong, semua akun Supabase lolos. */
export function isAdminEmail(email: unknown) {
  const allowed = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
  return allowed.length === 0 || (typeof email === "string" && allowed.includes(email.toLowerCase()))
}
