// Jalankan: node --test utils/session.test.mjs
import assert from "node:assert/strict"
import { test } from "node:test"
import { IDLE_LIMIT_MS, MAX_SESSION_MS, activityCookie, checkSession, isAdminEmail } from "./session.ts"

const now = 1_800_000_000_000
const minutes = (n) => n * 60_000

test("sesi aktif tetap berlaku", () => {
  const startedAt = now - minutes(90)
  assert.deepEqual(checkSession(undefined, activityCookie(startedAt, now - minutes(5)), now), { startedAt })
})

test("diam lebih dari batas = idle", () => {
  assert.equal(checkSession(undefined, activityCookie(now - minutes(90), now - IDLE_LIMIT_MS - 1), now), "idle")
})

test("cookie hilang atau rusak = idle", () => {
  assert.equal(checkSession(undefined, undefined, now), "idle")
  assert.equal(checkSession(undefined, "abc", now), "idle")
  assert.equal(checkSession(undefined, `${now}.`, now), "idle")
})

test("lebih dari 24 jam sejak login = expired, walau masih aktif", () => {
  assert.equal(checkSession(undefined, activityCookie(now - MAX_SESSION_MS - 1, now), now), "expired")
})

test("waktu login di JWT menang atas cookie yang dimajukan", () => {
  const amr = [{ method: "password", timestamp: (now - MAX_SESSION_MS - minutes(1)) / 1000 }]
  assert.equal(checkSession(amr, activityCookie(now, now), now), "expired")
})

test("amr berbentuk tak dikenal diabaikan", () => {
  assert.deepEqual(checkSession(["pwd"], activityCookie(now, now), now), { startedAt: now })
})

test("ADMIN_EMAILS", () => {
  delete process.env.ADMIN_EMAILS
  assert.equal(isAdminEmail("siapa@saja.com"), true)
  process.env.ADMIN_EMAILS = "Admin@Contoh.com, kedua@contoh.com"
  assert.equal(isAdminEmail("admin@contoh.com"), true)
  assert.equal(isAdminEmail("lain@contoh.com"), false)
  assert.equal(isAdminEmail(undefined), false)
  delete process.env.ADMIN_EMAILS
})
