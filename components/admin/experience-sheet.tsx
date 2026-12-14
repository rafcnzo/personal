'use client'

import { useState } from "react"
import { Pencil, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createExperience, updateExperience } from "@/app/admin/experiences/actions"
import { notify } from "@/components/admin/delete-button"
import { FormField } from "@/components/admin/form-field"
import { SubmitButton } from "@/components/submit-button"

export type Experience = {
  id: number
  title: string
  company: string
  start_date: string
  end_date: string
  description: string | null
  type: string
}

export function ExperienceSheet({ exp }: { exp?: Experience }) {
  const [open, setOpen] = useState(false)

  async function handleSubmit(formData: FormData) {
    if (await notify(exp ? updateExperience(formData) : createExperience(formData))) setOpen(false)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {exp ? (
          <Button variant="ghost" size="icon-sm" aria-label="Ubah riwayat" className="text-muted-foreground">
            <Pencil strokeWidth={1.5} />
          </Button>
        ) : (
          <Button>
            <Plus strokeWidth={1.5} /> Tambah riwayat
          </Button>
        )}
      </SheetTrigger>

      <SheetContent>
        <SheetHeader>
          <SheetTitle className="text-lg font-medium">{exp ? "Ubah riwayat" : "Riwayat baru"}</SheetTitle>
          <SheetDescription>Pekerjaan atau organisasi yang tampil di bagian pengalaman</SheetDescription>
        </SheetHeader>

        <form action={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          {exp && <input type="hidden" name="id" value={exp.id} />}

          <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6">
            <FormField label="Kategori" htmlFor="type">
              <Select name="type" defaultValue={exp?.type ?? "Work"}>
                <SelectTrigger id="type" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Work">Pekerjaan</SelectItem>
                  <SelectItem value="Organization">Organisasi</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Posisi" htmlFor="title">
              <Input id="title" name="title" defaultValue={exp?.title} required maxLength={200} placeholder="Software Engineer" />
            </FormField>

            <FormField label="Perusahaan atau organisasi" htmlFor="company">
              <Input id="company" name="company" defaultValue={exp?.company} required maxLength={200} />
            </FormField>

            <div className="grid grid-cols-2 gap-4">
              <FormField label="Mulai" htmlFor="start_date">
                <Input id="start_date" name="start_date" defaultValue={exp?.start_date} required maxLength={40} placeholder="Jan 2023" />
              </FormField>
              <FormField label="Selesai" htmlFor="end_date">
                <Input id="end_date" name="end_date" defaultValue={exp?.end_date} required maxLength={40} placeholder="Sekarang" />
              </FormField>
            </div>

            <FormField label="Deskripsi" htmlFor="description" hint="Opsional. Satu pencapaian per baris">
              <Textarea id="description" name="description" defaultValue={exp?.description ?? ""} rows={8} maxLength={5000} />
            </FormField>
          </div>

          <SheetFooter>
            <SheetClose asChild>
              <Button variant="outline" type="button">Batal</Button>
            </SheetClose>
            <SubmitButton>Simpan</SubmitButton>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
