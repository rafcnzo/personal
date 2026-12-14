'use client'

import { useTransition } from "react"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DeleteButton, notify } from "@/components/admin/delete-button"
import { deleteMessage, markAsRead } from "./actions"

export function MessageActions({ id, isRead }: { id: number; isRead: boolean }) {
  const [pending, startTransition] = useTransition()

  return (
    <div className="flex shrink-0 items-center gap-1">
      {!isRead && (
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => startTransition(async () => void (await notify(markAsRead(id))))}
        >
          <Check strokeWidth={1.5} /> Tandai dibaca
        </Button>
      )}
      <DeleteButton
        id={id}
        action={deleteMessage}
        label="pesan"
        description="Pesan ini dihapus permanen dan tidak bisa dikembalikan."
      />
    </div>
  )
}
