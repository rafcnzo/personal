import { EmptyState, PageHeader } from "@/components/admin/page-header"
import { cn, formatDateTime } from "@/lib/utils"
import { requireAdmin } from "@/utils/supabase/server"
import { MessageActions } from "./message-actions"

export const metadata = { title: "Pesan" }

type Message = {
  id: number
  name: string
  email: string
  message: string
  is_read: boolean
  created_at: string
}

export default async function MessagesPage() {
  const { supabase } = await requireAdmin()
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<Message[]>()

  const messages = data ?? []
  const unreadCount = messages.filter((message) => !message.is_read).length

  return (
    <>
      <PageHeader
        title="Pesan"
        description={
          unreadCount > 0
            ? `${unreadCount} dari ${messages.length} pesan belum dibaca`
            : "Pesan dari form kontak situs portofolio"
        }
      />

      {error ? (
        <p className="text-sm text-destructive">Gagal memuat pesan: {error.message}</p>
      ) : messages.length === 0 ? (
        <EmptyState title="Belum ada pesan masuk" hint="Pesan dari form kontak situs muncul di sini" />
      ) : (
        <ul className="divide-y rounded-xl border">
          {messages.map((message) => (
            <li key={message.id} className="relative px-5 py-4">
              {/* Titik emerald = belum dibaca */}
              {!message.is_read && <span aria-hidden className="absolute left-2 top-[22px] size-1.5 rounded-full bg-emerald-500" />}
              <div className="min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <div className="min-w-0">
                    <p className={cn("text-sm", !message.is_read && "font-medium")}>
                      {message.name}
                      {!message.is_read && <span className="sr-only"> (belum dibaca)</span>}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <a href={`mailto:${message.email}`} className="underline-offset-4 hover:text-foreground hover:underline">
                        {message.email}
                      </a>{" "}
                      <span aria-hidden>·</span>{" "}
                      <time className="font-mono">{formatDateTime(message.created_at)}</time>
                    </p>
                  </div>
                  <MessageActions id={message.id} isRead={message.is_read} />
                </div>
                <p
                  className={cn(
                    "mt-3 max-w-3xl whitespace-pre-wrap break-words text-sm leading-relaxed",
                    message.is_read && "text-muted-foreground"
                  )}
                >
                  {message.message}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
