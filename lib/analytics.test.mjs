// Jalankan: npm test
import assert from "node:assert/strict"
import { test } from "node:test"
import { summarize } from "./analytics.ts"

const now = new Date("2026-12-14T05:00:00Z") // 12.00 WIB
const view = (created_at, extra = {}) => ({
  created_at,
  path: "/",
  referrer: null,
  ip: "203.0.113.7",
  visitor_id: "a",
  country: "ID",
  region: null,
  city: "Jakarta",
  device: "mobile",
  browser: "Chrome",
  ...extra,
})

test("menghitung kunjungan, pengunjung unik, dan hari ini", () => {
  const stats = summarize(
    [
      view("2026-12-14T03:00:00Z"),
      view("2026-12-14T04:00:00Z"),
      view("2026-12-14T04:30:00Z", { visitor_id: "b", referrer: "github.com", path: "/journey" }),
      view("2026-12-12T10:00:00Z"),
    ],
    7,
    now
  )
  assert.equal(stats.views, 4)
  assert.equal(stats.visitors, 2)
  assert.deepEqual(stats.today, { date: "2026-12-14", views: 3, visitors: 2 })
  assert.equal(stats.daily.length, 7)
  assert.equal(stats.daily[0].date, "2026-12-08")
  assert.deepEqual(stats.pages, [{ label: "/", count: 3 }, { label: "/journey", count: 1 }])
  assert.deepEqual(stats.referrers[0], { label: "Langsung", count: 3 })
  assert.deepEqual(stats.countries, [{ label: "Indonesia", count: 4 }])
  assert.deepEqual(stats.cities, [{ label: "Jakarta, ID", count: 4 }])
  assert.deepEqual(stats.devices, [{ label: "HP", count: 4 }])
})

test("hari dihitung menurut WIB: 23.30 UTC sudah masuk hari berikutnya", () => {
  const stats = summarize([view("2026-12-13T23:30:00Z")], 7, now)
  assert.equal(stats.today.views, 1)
})

test("baris di luar rentang dan data kosong tidak merusak hitungan", () => {
  const stats = summarize([view("2026-11-01T00:00:00Z"), view("2026-12-14T01:00:00Z", { country: null, city: null, device: null, browser: null })], 7, now)
  assert.equal(stats.views, 1)
  assert.deepEqual(stats.countries, [{ label: "Tidak diketahui", count: 1 }])
  assert.deepEqual(stats.cities, [])
})
