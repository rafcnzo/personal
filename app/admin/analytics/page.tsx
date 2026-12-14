import { EmptyState, PageHeader } from "@/components/admin/page-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { countryName, summarize, type PageView, type Ranked } from "@/lib/analytics"
import { formatDateTime } from "@/lib/utils"
import type { AdminSupabase } from "@/utils/admin-action"
import { requireAdmin } from "@/utils/supabase/server"
import { DailyChart } from "./daily-chart"

export const metadata = { title: "Analitik" }

const DAYS = 30
const PAGE_SIZE = 1000 // batas baris per request dari Supabase
// shortcut: dihitung di server dari baris mentah, maksimal 10.000 kunjungan per 30 hari; pindah ke fungsi SQL bila lebih
const MAX_ROWS = 10_000
const RECENT = 50

function Stat({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="rounded-xl border p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl tabular-nums tracking-tight">{value.toLocaleString("id-ID")}</p>
      <p className="mt-1 text-xs text-muted-foreground">{note}</p>
    </div>
  )
}

function RankedList({ title, items }: { title: string; items: Ranked }) {
  const max = Math.max(1, ...items.map((item) => item.count))
  return (
    <section className="rounded-xl border p-5">
      <h2 className="text-sm font-medium">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Belum ada data</p>
      ) : (
        <ol className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item.label}>
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="truncate">{item.label}</span>
                <span className="font-mono tabular-nums text-muted-foreground">{item.count.toLocaleString("id-ID")}</span>
              </div>
              <div className="mt-1 h-1 rounded-full bg-muted" aria-hidden>
                <div className="h-full rounded-full bg-foreground/30" style={{ width: `${(item.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

/** Baris kunjungan DAYS hari terakhir, terbaru dulu, diambil per halaman karena Supabase membatasi 1.000 baris */
async function loadViews(supabase: AdminSupabase) {
  const since = new Date(Date.now() - DAYS * 86_400_000).toISOString()
  const rows: PageView[] = []
  for (let from = 0; from < MAX_ROWS; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("page_views")
      .select("created_at, path, referrer, ip, visitor_id, country, region, city, device, browser")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .range(from, from + PAGE_SIZE - 1)
      .returns<PageView[]>()
    if (error) return { rows, failure: error.message }
    rows.push(...data)
    if (data.length < PAGE_SIZE) break
  }
  return { rows, failure: null }
}

export default async function AnalyticsPage() {
  const { supabase } = await requireAdmin()
  const { rows, failure } = await loadViews(supabase)

  const header = <PageHeader title="Analitik" description={`Pengunjung situs portofolio dalam ${DAYS} hari terakhir`} />

  if (failure) {
    return (
      <>
        {header}
        <div className="rounded-xl border border-dashed p-6 text-sm">
          <p className="font-medium">Data kunjungan belum bisa dibaca</p>
          <p className="mt-1 text-muted-foreground">
            Jalankan <code className="font-mono text-foreground">supabase/page_views.sql</code> di SQL Editor Supabase untuk
            membuat tabelnya. Pesan dari Supabase: {failure}
          </p>
        </div>
      </>
    )
  }

  const stats = summarize(rows, DAYS)

  return (
    <>
      {header}

      {rows.length >= MAX_ROWS && (
        <p className="text-sm text-muted-foreground">
          Hanya {MAX_ROWS.toLocaleString("id-ID")} kunjungan terbaru yang dihitung, jadi angka di bawah lebih kecil dari sebenarnya
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Kunjungan" value={stats.views} note={`${DAYS} hari terakhir`} />
        <Stat label="Pengunjung unik" value={stats.visitors} note="Dihitung per orang per hari" />
        <Stat label="Hari ini" value={stats.today.views} note={`${stats.today.visitors} pengunjung`} />
      </div>

      <section className="rounded-xl border p-5">
        <h2 className="mb-8 text-sm font-medium">Kunjungan per hari</h2>
        <DailyChart days={stats.daily} />
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <RankedList title="Halaman" items={stats.pages} />
        <RankedList title="Asal kunjungan" items={stats.referrers} />
        <RankedList title="Negara" items={stats.countries} />
        <RankedList title="Kota" items={stats.cities} />
        <RankedList title="Perangkat" items={stats.devices} />
        <RankedList title="Browser" items={stats.browsers} />
      </div>

      <section>
        <h2 className="mb-4 text-sm font-medium">Kunjungan terbaru</h2>
        {rows.length === 0 ? (
          <EmptyState
            title="Belum ada kunjungan tercatat"
            hint="Kunjungan mulai tercatat setelah situs portofolio di-deploy dengan pencatatnya"
          />
        ) : (
          <div className="overflow-hidden rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/60 hover:bg-muted/60">
                  {["Waktu", "IP", "Lokasi", "Halaman", "Asal", "Perangkat"].map((column) => (
                    <TableHead key={column} className="h-10 px-4 text-xs font-medium text-muted-foreground">
                      {column}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.slice(0, RECENT).map((row, index) => (
                  <TableRow key={`${row.created_at}-${index}`}>
                    <TableCell className="px-4 py-3 font-mono text-xs text-muted-foreground">{formatDateTime(row.created_at)}</TableCell>
                    <TableCell className="px-4 py-3 font-mono text-xs">{row.ip ?? "—"}</TableCell>
                    <TableCell className="px-4 py-3">
                      {[row.city, row.country && countryName(row.country)].filter(Boolean).join(", ") || "—"}
                    </TableCell>
                    <TableCell className="max-w-48 truncate px-4 py-3 font-mono text-xs">{row.path}</TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground">{row.referrer ?? "Langsung"}</TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground">
                      {[row.browser, row.device].filter(Boolean).join(" · ") || "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </>
  )
}
