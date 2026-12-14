'use client'

import { useState } from "react"
import { Pencil, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { createSkill, updateSkill } from "@/app/admin/skills/actions"
import { notify } from "@/components/admin/delete-button"
import { FormField } from "@/components/admin/form-field"
import { SubmitButton } from "@/components/submit-button"

export type Skill = {
  id: number
  name: string
  category: string
  percentage: number
}

export function SkillSheet({ skill }: { skill?: Skill }) {
  const [open, setOpen] = useState(false)

  async function handleSubmit(formData: FormData) {
    if (await notify(skill ? updateSkill(formData) : createSkill(formData))) setOpen(false)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {skill ? (
          <Button variant="ghost" size="icon-sm" aria-label="Ubah keahlian" className="text-muted-foreground">
            <Pencil strokeWidth={1.5} />
          </Button>
        ) : (
          <Button>
            <Plus strokeWidth={1.5} /> Tambah keahlian
          </Button>
        )}
      </SheetTrigger>

      <SheetContent>
        <SheetHeader>
          <SheetTitle className="text-lg font-medium">{skill ? "Ubah keahlian" : "Keahlian baru"}</SheetTitle>
          <SheetDescription>Tampil di bagian keahlian halaman portofolio</SheetDescription>
        </SheetHeader>

        <form action={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          {skill && <input type="hidden" name="id" value={skill.id} />}

          <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6">
            <FormField label="Nama" htmlFor="name">
              <Input id="name" name="name" defaultValue={skill?.name} required maxLength={80} placeholder="Laravel" />
            </FormField>

            <FormField label="Kategori" htmlFor="category">
              <Select name="category" defaultValue={skill?.category || "Hard Skill"}>
                <SelectTrigger id="category" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Hard Skill">Hard skill</SelectItem>
                  <SelectItem value="Soft Skill">Soft skill</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Tingkat kemahiran (%)" htmlFor="percentage" hint="Angka 1 sampai 100">
              <Input
                id="percentage"
                name="percentage"
                type="number"
                min={1}
                max={100}
                defaultValue={skill?.percentage ?? 80}
                required
                className="font-mono tabular-nums"
              />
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
