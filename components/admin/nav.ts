import { ChartColumn, FolderKanban, History, LayoutDashboard, Mail, Palette, UserRound, Wrench, type LucideIcon } from "lucide-react"

// Satu sumber untuk sidebar dan breadcrumb
export const NAV_ITEMS: { title: string; url: string; icon: LucideIcon }[] = [
  { title: "Dasbor", url: "/admin", icon: LayoutDashboard },
  { title: "Analitik", url: "/admin/analytics", icon: ChartColumn },
  { title: "Proyek", url: "/admin/projects", icon: FolderKanban },
  { title: "Keahlian", url: "/admin/skills", icon: Wrench },
  { title: "Pengalaman", url: "/admin/experiences", icon: History },
  { title: "Pesan", url: "/admin/messages", icon: Mail },
  { title: "Tampilan", url: "/admin/appearances", icon: Palette },
  { title: "Profil", url: "/admin/settings", icon: UserRound },
]
