export type PageView = {
  created_at: string
  path: string
  referrer: string | null
  ip: string | null
  visitor_id: string
  country: string | null
  region: string | null
  city: string | null
  device: string | null
  browser: string | null
}

export type Ranked = { label: string; count: number }[]

// Hari dihitung menurut WIB, bukan zona waktu server. en-CA menghasilkan "2026-12-14"
const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" })
const DAY_MS = 86_400_000

const DEVICE_LABELS: Record<string, string> = { desktop: "Desktop", mobile: "HP", tablet: "Tablet" }
const regionNames = new Intl.DisplayNames("id", { type: "region" })

export function countryName(code: string | null) {
  if (!code) return "Tidak diketahui"
  try {
    return regionNames.of(code) ?? code
  } catch {
    return code
  }
}

/** Ringkasan kunjungan untuk `days` hari terakhir (termasuk hari ini). Baris di luar rentang diabaikan. */
export function summarize(rows: PageView[], days: number, now = new Date()) {
  const daily = new Map<string, { views: number; visitors: Set<string> }>()
  for (let back = days - 1; back >= 0; back--) {
    daily.set(dayKey.format(new Date(now.getTime() - back * DAY_MS)), { views: 0, visitors: new Set() })
  }

  const visitors = new Set<string>()
  const counts = {
    pages: new Map<string, number>(),
    referrers: new Map<string, number>(),
    countries: new Map<string, number>(),
    cities: new Map<string, number>(),
    devices: new Map<string, number>(),
    browsers: new Map<string, number>(),
  }
  const add = (map: Map<string, number>, label: string) => map.set(label, (map.get(label) ?? 0) + 1)
  let views = 0

  for (const row of rows) {
    const day = daily.get(dayKey.format(new Date(row.created_at)))
    if (!day) continue
    views++
    day.views++
    day.visitors.add(row.visitor_id)
    visitors.add(row.visitor_id)
    add(counts.pages, row.path)
    add(counts.referrers, row.referrer ?? "Langsung")
    add(counts.countries, countryName(row.country))
    if (row.city) add(counts.cities, row.country ? `${row.city}, ${row.country}` : row.city)
    add(counts.devices, DEVICE_LABELS[row.device ?? ""] ?? "Tidak diketahui")
    add(counts.browsers, row.browser ?? "Tidak diketahui")
  }

  const top = (map: Map<string, number>): Ranked =>
    [...map]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([label, count]) => ({ label, count }))

  const series = [...daily].map(([date, day]) => ({ date, views: day.views, visitors: day.visitors.size }))
  return {
    views,
    visitors: visitors.size,
    today: series[series.length - 1],
    daily: series,
    pages: top(counts.pages),
    referrers: top(counts.referrers),
    countries: top(counts.countries),
    cities: top(counts.cities),
    devices: top(counts.devices),
    browsers: top(counts.browsers),
  }
}
