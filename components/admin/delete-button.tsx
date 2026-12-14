'use client'

import { useState } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import type { ActionResult } from "@/utils/admin-action"

/** Tampilkan hasil server action sebagai notifikasi; mengembalikan true bila berhasil */
export async function notify(result: Promise<ActionResult>) {
  const { success, message } = await result
  if (success) toast.success(message)
  else toast.error(message)
  return success
}

/** Tombol hapus dengan konfirmasi, dipakai untuk proyek, keahlian, riwayat, dan pesan */
export function DeleteButton({
  id,
  action,
  label,
  description,
}: {
  id: number
  action: (id: number) => Promise<ActionResult>
  /** Nama benda yang dihapus, misalnya "proyek" */
  label: string
  description: string
}) {
  const [pending, setPending] = useState(false)

  async function handleDelete() {
    setPending(true)
    await notify(action(id))
    setPending(false)
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Hapus ${label}`}
          disabled={pending}
          className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 strokeWidth={1.5} />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="sm:max-w-sm">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-base font-medium">Hapus {label} ini?</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} className="bg-destructive text-white hover:bg-destructive/90">
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
