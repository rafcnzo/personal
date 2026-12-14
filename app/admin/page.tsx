import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { PageHeader } from "@/components/admin/page-header"
import { StatusDot } from "@/components/admin/status-dot"
import { cn, formatDateTime } from "@/lib/utils"
import { requireAdmin } from "@/utils/supabase/server"

export const metadata = { title: "Dasbor" }

function Stat({ label, value, note, href }: { label: string; value: number; note: string; href: string }) {
  return (
    <Link href={href} className="rounded-xl border p-5 transition-colors hover:bg-muted/60">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl tabular-nums tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{note}</p>
    </Link>
  )
}

function Panel({ title, href, linkLabel, className, children }: { title: string; href: string; linkLabel: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("rounded-xl border", className)}>
      <div className="flex items-center justify-between border-b px-5 py-4">
        <h2 className="text-sm font-medium">{title}</h2>
        <Link href={href} className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
          {linkLabel} <ArrowRight className="size-4" strokeWidth={1.5} />
        </Link>
      </div>
      {children}
    </section>
  )
}

export default async function AdminDashboard() {
  const { supabase } = await requireAdmin()
  const [projects, skills, experiences, unread] = await Promise.all([
    supabase.from("projects").select("id, title, status").order("created_at", { ascending: false }),
    supabase.from("skills").select("id", { count: "exact", head: true }),
    supabase.from("experiences").select("id", { count: "exact", head: true }),
    supabase
      .from("messages")
      .select("id, name, message, created_at", { count: "exact" })
      .eq("is_read", false)
      .order("created_at", { ascending: false })
      .limit(5),
  ])

  const allProjects = projects.data ?? []
  const unfinished = allProjects.filter((project) => project.status !== "Completed")
  const unreadMessages = unread.data ?? []
  const unreadCount = unread.count ?? 0

  return (
    <>
      <PageHeader title="Dasbor" description="Ringkasan isi portofolio dan hal yang menunggu ditindaklanjuti" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Proyek" value={allProjects.length} note={`${allProjects.length - unfinished.length} selesai`} href="/admin/projects" />
        <Stat label="Keahlian" value={skills.count ?? 0} note="Hard skill dan soft skill" href="/admin/skills" />
        <Stat label="Pengalaman" value={experiences.count ?? 0} note="Pekerjaan dan organisasi" href="/admin/experiences" />
        <Stat label="Pesan belum dibaca" value={unreadCount} note="Dari form kontak situs" href="/admin/messages" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Pesan belum dibaca" href="/admin/messages" linkLabel="Buka pesan" className="lg:col-span-2">
            {unreadMessages.length === 0 ? (
              <p className="px-5 py-8 text-sm text-muted-foreground">Semua pesan sudah dibaca</p>
            ) : (
              <ul className="divide-y">
                {unreadMessages.map((message) => (
                  <li key={message.id} className="flex items-baseline gap-4 px-5 py-3">
                    <span className="size-1.5 shrink-0 -translate-y-0.5 rounded-full bg-emerald-500" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{message.name}</p>
                      <p className="truncate text-sm text-muted-foreground">{message.message}</p>
                    </div>
                    <time className="shrink-0 font-mono text-xs text-muted-foreground">{formatDateTime(message.created_at)}</time>
                  </li>
                ))}
              </ul>
            )}
        </Panel>

        <Panel title="Proyek belum selesai" href="/admin/projects" linkLabel="Semua proyek">
          {unfinished.length === 0 ? (
            <p className="px-5 py-8 text-sm text-muted-foreground">Semua proyek sudah selesai</p>
          ) : (
            <ul className="divide-y">
              {unfinished.slice(0, 5).map((project) => (
                <li key={project.id} className="flex items-center justify-between gap-4 px-5 py-3">
                  <span className="truncate text-sm">{project.title || "Tanpa judul"}</span>
                  <StatusDot status={project.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  )
}
