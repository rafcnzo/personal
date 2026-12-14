"use client"

import * as React from "react"
import { ChevronUp, LogOut } from "lucide-react"
import { usePathname } from "next/navigation"
import Link from "next/link"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { signOut } from "@/app/login/actions"
import { NAV_ITEMS } from "@/components/admin/nav"

type Props = {
  user: { email: string }
  /** Jumlah pesan belum dibaca, tampil di baris Pesan */
  unreadMessages: number
} & React.ComponentProps<typeof Sidebar>

export function AppSidebar({ user, unreadMessages, ...props }: Props) {
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon" {...props} className="bg-black">
      <SidebarHeader className="border-0 px-8 pb-6 pt-8 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:pb-2 group-data-[collapsible=icon]:pt-6">
        <div className="group-data-[collapsible=icon]:hidden">
          <p className="text-lg font-medium tracking-tight text-white">Rafcnzo</p>
          <p className="font-mono text-xs text-white/50">panel admin</p>
        </div>
        <div className="mx-auto hidden size-8 items-center justify-center rounded-lg bg-white/10 text-sm font-medium text-white group-data-[collapsible=icon]:flex">
          R
        </div>
      </SidebarHeader>

      <SidebarContent className="flex-1 overflow-visible border-0 p-0">
        <SidebarGroup className="border-0 px-0 py-2">
          <SidebarGroupContent className="px-0">
            <SidebarMenu className="gap-1 pl-4 group-data-[collapsible=icon]:px-2">
              {NAV_ITEMS.map((item) => {
                const isActive = pathname === item.url
                const count = item.url === "/admin/messages" ? unreadMessages : 0
                return (
                  <SidebarMenuItem key={item.url} className="relative">
                    <SidebarMenuButton
                      asChild
                      tooltip={item.title}
                      className={
                        isActive
                          ? "relative z-10 h-10 w-full rounded-l-full rounded-r-none bg-white font-medium text-black shadow-none transition-none hover:bg-white hover:text-black group-data-[collapsible=icon]:!rounded-md"
                          : "mr-4 h-10 w-auto rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white group-data-[collapsible=icon]:mr-0 group-data-[collapsible=icon]:!rounded-md"
                      }
                    >
                      <Link href={item.url} aria-current={isActive ? "page" : undefined} className="flex items-center gap-3 px-4">
                        <item.icon className="size-4 shrink-0" strokeWidth={1.5} />
                        <span>{item.title}</span>
                        {count > 0 && (
                          <span className="ml-auto flex items-center gap-2 pr-2 font-mono text-xs tabular-nums group-data-[collapsible=icon]:hidden">
                            <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
                            {count}
                            <span className="sr-only">belum dibaca</span>
                          </span>
                        )}
                      </Link>
                    </SidebarMenuButton>

                    {/* Lengkung terbalik yang menyatukan tab aktif dengan area konten putih.
                        Satu gradien per sudut: dua kotak bertumpuk meninggalkan garis tipis di layar ber-scaling pecahan */}
                    {isActive && (
                      <>
                        <div
                          aria-hidden
                          className="pointer-events-none absolute -right-px -top-5 size-5 bg-[radial-gradient(circle_at_0_0,transparent_19.5px,white_20px)] group-data-[collapsible=icon]:hidden"
                        />
                        <div
                          aria-hidden
                          className="pointer-events-none absolute -bottom-5 -right-px size-5 bg-[radial-gradient(circle_at_0_100%,transparent_19.5px,white_20px)] group-data-[collapsible=icon]:hidden"
                        />
                      </>
                    )}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="mx-4 mb-4 rounded-2xl border-0 bg-white/10 p-1 group-data-[collapsible=icon]:mx-2 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="h-12 rounded-xl text-white hover:bg-white/10 hover:text-white data-[state=open]:bg-white/10 group-data-[collapsible=icon]:justify-center"
                >
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-sm font-medium uppercase text-white">
                    {user.email.charAt(0)}
                  </div>
                  <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate text-sm font-medium">Admin</span>
                    <span className="truncate text-xs text-white/60">{user.email}</span>
                  </div>
                  <ChevronUp className="ml-auto size-4 shrink-0 text-white/60 group-data-[collapsible=icon]:hidden" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-56">
                <DropdownMenuItem asChild>
                  <form action={signOut} className="w-full">
                    <button type="submit" className="flex w-full cursor-pointer items-center gap-2">
                      <LogOut className="size-4" strokeWidth={1.5} />
                      Keluar
                    </button>
                  </form>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
