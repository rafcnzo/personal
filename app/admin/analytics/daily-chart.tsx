'use client'

import { useState } from "react"
import { cn } from "@/lib/utils"

type Day = { date: string; views: number; visitors: number }

const dayLabel = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" })
const label = (date: string) => dayLabel.format(new Date(`${date}T00:00:00Z`))

/** Kunjungan per hari: satu seri, satu sumbu. Hari ini beraksen emerald, hari lain netral. */
export function DailyChart({ days }: { days: Day[] }) {
  const [active, setActive] = useState<number | null>(null)
  const max = Math.max(1, ...days.map((day) => day.views))
  const shown = active === null ? null : days[active]

  return (
    <figure>
      <div className="flex gap-3">
        {/* Skala sumbu Y: nol dan nilai tertinggi saja */}
        <div className="flex h-44 flex-col justify-between text-right font-mono text-xs tabular-nums text-muted-foreground" aria-hidden>
          <span>{max}</span>
          <span>0</span>
        </div>

        <div className="relative flex-1">
          <div className="absolute inset-x-0 top-0 border-t border-dashed" aria-hidden />
          <ul className="flex h-44 items-end gap-0.5 border-b" onPointerLeave={() => setActive(null)}>
            {days.map((day, index) => (
              <li
                key={day.date}
                tabIndex={0}
                aria-label={`${label(day.date)}: ${day.views} kunjungan, ${day.visitors} pengunjung`}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                className="group flex h-full flex-1 items-end justify-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className={cn(
                    "w-full max-w-6 rounded-t-[4px] transition-opacity",
                    index === days.length - 1 ? "bg-emerald-500" : "bg-foreground",
                    active !== null && active !== index && "opacity-40"
                  )}
                  style={{ height: day.views ? `max(2px, ${(day.views / max) * 100}%)` : 0 }}
                />
              </li>
            ))}
          </ul>

          {shown && active !== null && (
            <div
              role="status"
              className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border bg-popover px-3 py-2 text-xs shadow-sm"
              style={{ left: `clamp(4.5rem, ${((active + 0.5) / days.length) * 100}%, calc(100% - 4.5rem))` }}
            >
              <p className="font-medium">
                <span className="font-mono tabular-nums">{shown.views}</span> kunjungan{" "}
                <span className="text-muted-foreground">
                  · <span className="font-mono tabular-nums">{shown.visitors}</span> pengunjung
                </span>
              </p>
              <p className="text-muted-foreground">{label(shown.date)}</p>
            </div>
          )}

          <div className="mt-2 flex justify-between font-mono text-xs text-muted-foreground" aria-hidden>
            <span>{label(days[0].date)}</span>
            <span>{label(days[Math.floor(days.length / 2)].date)}</span>
            <span>Hari ini</span>
          </div>
        </div>
      </div>

      {/* Versi tabel untuk pembaca layar */}
      <table className="sr-only">
        <caption>Kunjungan per hari</caption>
        <thead>
          <tr>
            <th>Tanggal</th>
            <th>Kunjungan</th>
            <th>Pengunjung</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.date}>
              <td>{label(day.date)}</td>
              <td>{day.views}</td>
              <td>{day.visitors}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
