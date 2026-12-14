import { DeleteButton } from "@/components/admin/delete-button"
import { EmptyState, PageHeader } from "@/components/admin/page-header"
import { SkillSheet, type Skill } from "@/components/admin/skill-sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { requireAdmin } from "@/utils/supabase/server"
import { deleteSkill } from "./actions"

export const metadata = { title: "Keahlian" }

function SkillList({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) return <EmptyState title="Belum ada keahlian di kategori ini" />

  return (
    <ul className="divide-y rounded-xl border">
      {skills.map((skill) => (
        <li key={skill.id} className="flex items-center gap-4 px-5 py-3">
          <span className="w-40 shrink-0 truncate text-sm font-medium sm:w-56">{skill.name}</span>
          <div
            role="img"
            aria-label={`${skill.percentage} persen`}
            className="hidden h-1.5 flex-1 overflow-hidden rounded-full bg-muted sm:block"
          >
            <div className="h-full rounded-full bg-foreground" style={{ width: `${skill.percentage}%` }} />
          </div>
          <span className="ml-auto w-12 shrink-0 text-right font-mono text-sm tabular-nums text-muted-foreground">
            {skill.percentage}%
          </span>
          <div className="flex shrink-0 gap-1">
            <SkillSheet skill={skill} />
            <DeleteButton
              id={skill.id}
              action={deleteSkill}
              label="keahlian"
              description="Keahlian ini dihapus permanen dan tidak bisa dikembalikan."
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default async function SkillsPage() {
  const { supabase } = await requireAdmin()
  const { data } = await supabase
    .from("skills")
    .select("*")
    .order("percentage", { ascending: false })
    .returns<Skill[]>()

  const skills = data ?? []
  const hardSkills = skills.filter((skill) => skill.category === "Hard Skill")
  const softSkills = skills.filter((skill) => skill.category === "Soft Skill")

  return (
    <>
      <PageHeader title="Keahlian" description="Hard skill dan soft skill beserta tingkat kemahirannya">
        <SkillSheet />
      </PageHeader>

      <Tabs defaultValue="hard" className="gap-4">
        <TabsList>
          <TabsTrigger value="hard">
            Hard skill <span className="font-mono text-xs tabular-nums text-muted-foreground">{hardSkills.length}</span>
          </TabsTrigger>
          <TabsTrigger value="soft">
            Soft skill <span className="font-mono text-xs tabular-nums text-muted-foreground">{softSkills.length}</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="hard">
          <SkillList skills={hardSkills} />
        </TabsContent>
        <TabsContent value="soft">
          <SkillList skills={softSkills} />
        </TabsContent>
      </Tabs>
    </>
  )
}
