'use client'

import { usePathname } from "next/navigation"
import { NAV_ITEMS } from "@/components/admin/nav"

/** Nama halaman yang sedang dibuka, untuk bilah atas */
export function PageCrumb() {
  const pathname = usePathname()
  const current = NAV_ITEMS.find((item) => item.url === pathname)
  return (
    <p className="text-sm text-muted-foreground">
      Admin <span aria-hidden>/</span> <span className="text-foreground">{current?.title ?? "Halaman"}</span>
    </p>
  )
}
