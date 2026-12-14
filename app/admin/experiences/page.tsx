import { DeleteButton } from "@/components/admin/delete-button"
import { ExperienceSheet, type Experience } from "@/components/admin/experience-sheet"
import { EmptyState, PageHeader } from "@/components/admin/page-header"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { requireAdmin } from "@/utils/supabase/server"
import { deleteExperience } from "./actions"

export const metadata = { title: "Pengalaman" }

function Timeline({ items, emptyLabel }: { items: Experience[]; emptyLabel: string }) {
  if (items.length === 0) return <EmptyState title={emptyLabel} />

  return (
    <ol>
      {items.map((item, index) => (
        <li key={item.id} className="relative flex gap-5 pb-8 last:pb-0">
          {/* Rel waktu: titik per riwayat, garis menyambung ke riwayat berikutnya */}
          {index < items.length - 1 && <div className="absolute -bottom-2 left-[3px] top-5 w-px bg-foreground/15" aria-hidden />}
          <div className="relative mt-2 size-[7px] shrink-0 rounded-full bg-foreground" aria-hidden />

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-medium">{item.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {item.company} <span aria-hidden>·</span>{" "}
                  <span className="font-mono text-xs">
                    {item.start_date} – {item.end_date}
                  </span>
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <ExperienceSheet exp={item} />
                <DeleteButton
                  id={item.id}
                  action={deleteExperience}
                  label="riwayat"
                  description="Riwayat ini dihapus permanen dan tidak bisa dikembalikan."
                />
              </div>
            </div>
            {item.description && (
              <p className="mt-2 line-clamp-4 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}

export default async function ExperiencesPage() {
  const { supabase } = await requireAdmin()
  const { data } = await supabase
    .from("experiences")
    .select("*")
    .order("id", { ascending: false })
    .returns<Experience[]>()

  const experiences = data ?? []
  const works = experiences.filter((item) => item.type === "Work")
  const organizations = experiences.filter((item) => item.type === "Organization")

  return (
    <>
      <PageHeader title="Pengalaman" description="Riwayat pekerjaan dan organisasi">
        <ExperienceSheet />
      </PageHeader>

      <Tabs defaultValue="work" className="gap-6">
        <TabsList>
          <TabsTrigger value="work">
            Pekerjaan <span className="font-mono text-xs tabular-nums text-muted-foreground">{works.length}</span>
          </TabsTrigger>
          <TabsTrigger value="organization">
            Organisasi <span className="font-mono text-xs tabular-nums text-muted-foreground">{organizations.length}</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="work">
          <Timeline items={works} emptyLabel="Belum ada riwayat pekerjaan" />
        </TabsContent>
        <TabsContent value="organization">
          <Timeline items={organizations} emptyLabel="Belum ada riwayat organisasi" />
        </TabsContent>
      </Tabs>
    </>
  )
}
