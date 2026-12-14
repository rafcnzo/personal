import { PageHeader } from "@/components/admin/page-header"
import { requireAdmin } from "@/utils/supabase/server"
import { SettingsForm, type Biodata } from "./settings-form"

export const metadata = { title: "Profil" }

export default async function SettingsPage() {
  const { supabase } = await requireAdmin()
  const { data: biodata, error } = await supabase.from("biodata").select("*").eq("id", 1).single<Biodata>()

  return (
    <>
      <PageHeader title="Profil" description="Nama, deskripsi, kontak, dan CV yang tampil di situs portofolio" />
      {error || !biodata ? (
        <p className="text-sm text-destructive">Gagal memuat profil{error ? `: ${error.message}` : ""}</p>
      ) : (
        <SettingsForm biodata={biodata} />
      )}
    </>
  )
}
