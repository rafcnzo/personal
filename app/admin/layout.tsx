import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { IdleLogout } from "@/components/admin/idle-logout"
import { PageCrumb } from "@/components/admin/page-crumb"
import { requireAdmin } from "@/utils/supabase/server"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await requireAdmin()
  const { count } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("is_read", false)

  return (
    <SidebarProvider>
      <IdleLogout />
      <AppSidebar user={{ email: user.email ?? "" }} unreadMessages={count ?? 0} />

      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-6 md:px-8">
          <SidebarTrigger className="-ml-1.5" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          <PageCrumb />
        </header>

        <main className="flex w-full min-w-0 max-w-7xl flex-1 flex-col gap-8 p-6 md:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
