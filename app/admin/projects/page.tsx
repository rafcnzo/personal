import { PageHeader } from "@/components/admin/page-header"
import { ProjectSheet } from "@/components/admin/project-sheet"
import { DataTable } from "@/components/ui/data-table"
import type { Project } from "@/lib/projects"
import { requireAdmin } from "@/utils/supabase/server"
import { columns } from "./columns"

export const metadata = { title: "Proyek" }

export default async function ProjectsPage() {
  const { supabase } = await requireAdmin()
  const { data: projects, error } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<Project[]>()

  return (
    <>
      <PageHeader title="Proyek" description="Karya yang tampil di halaman portofolio">
        <ProjectSheet />
      </PageHeader>

      {error ? (
        <p className="text-sm text-destructive">Gagal memuat proyek: {error.message}</p>
      ) : (
        <DataTable columns={columns} data={projects ?? []} emptyLabel="Belum ada proyek" />
      )}
    </>
  )
}
