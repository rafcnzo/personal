import { PageHeader } from "@/components/admin/page-header"
import { requireAdmin } from "@/utils/supabase/server"
import { AppearanceForm, type SiteSettings } from "./appearance-form"

export const metadata = { title: "Tampilan" }

export default async function AppearancePage() {
  const { supabase } = await requireAdmin()
  const { data: settings, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .single<SiteSettings>()

  return (
    <>
      <PageHeader title="Tampilan" description="Judul, warna tema, dan ikon situs portofolio" />
      {error || !settings ? (
        <p className="text-sm text-destructive">Gagal memuat pengaturan tampilan{error ? `: ${error.message}` : ""}</p>
      ) : (
        <AppearanceForm settings={settings} />
      )}
    </>
  )
}
