'use client'

import { useState } from "react"
import { Pencil, Plus, X } from "lucide-react"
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
import { createProject, updateProject } from "@/app/admin/projects/actions"
import { notify } from "@/components/admin/delete-button"
import { FormField } from "@/components/admin/form-field"
import { SubmitButton } from "@/components/submit-button"
import { PROJECT_STATUSES, STATUS_LABELS, parseImagePaths, parseStack, type Project } from "@/lib/projects"

export function ProjectSheet({ project }: { project?: Project }) {
  const [open, setOpen] = useState(false)
  const [existingImages, setExistingImages] = useState<string[]>([])
  const [stacks, setStacks] = useState<string[]>([])
  const [stackInput, setStackInput] = useState("")

  // Setiap kali dibuka, mulai lagi dari data tersimpan
  function handleOpenChange(next: boolean) {
    if (next) {
      setExistingImages(parseImagePaths(project?.image_path))
      setStacks(parseStack(project?.stack))
      setStackInput("")
    }
    setOpen(next)
  }

  function addStack() {
    const value = stackInput.trim()
    if (value && !stacks.includes(value)) setStacks([...stacks, value])
    setStackInput("")
  }

  async function handleSubmit(formData: FormData) {
    formData.set("stack", JSON.stringify(stacks))
    formData.set("existing_images", JSON.stringify(existingImages))
    if (await notify(project ? updateProject(formData) : createProject(formData))) setOpen(false)
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        {project ? (
          <Button variant="ghost" size="icon-sm" aria-label="Ubah proyek" className="text-muted-foreground">
            <Pencil strokeWidth={1.5} />
          </Button>
        ) : (
          <Button>
            <Plus strokeWidth={1.5} /> Tambah proyek
          </Button>
        )}
      </SheetTrigger>

      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="text-lg font-medium">{project ? "Ubah proyek" : "Proyek baru"}</SheetTitle>
          <SheetDescription>Tampil di halaman portofolio setelah disimpan</SheetDescription>
        </SheetHeader>

        <form action={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          {project && <input type="hidden" name="id" value={project.id} />}

          <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6">
            <FormField label="Judul" htmlFor="title">
              <Input id="title" name="title" defaultValue={project?.title ?? ""} required maxLength={200} />
            </FormField>

            <div className="grid grid-cols-2 gap-4">
              <FormField label="Kategori" htmlFor="category">
                <Input id="category" name="category" defaultValue={project?.category ?? ""} required maxLength={80} placeholder="Web app" />
              </FormField>
              <FormField label="Status" htmlFor="status">
                <Select name="status" defaultValue={project?.status || "Draft"}>
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </div>

            <FormField label="Tautan" htmlFor="url_link" hint="Opsional. Alamat demo atau repositori">
              <Input id="url_link" name="url_link" type="url" defaultValue={project?.url_link ?? ""} placeholder="https://" />
            </FormField>

            <FormField label="Deskripsi" htmlFor="description" hint="Opsional. Tampil di sisi belakang lembar proyek di situs">
              <Textarea id="description" name="description" defaultValue={project?.description ?? ""} rows={5} maxLength={2000} />
            </FormField>

            <FormField label="Tech stack" htmlFor="stack_input" hint="Tekan Enter untuk menambahkan">
              <div className="flex min-h-9 flex-wrap gap-2 rounded-md border border-input px-2 py-1.5 shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
                {stacks.map((stack) => (
                  <span key={stack} className="flex items-center gap-1 rounded bg-muted px-2 py-0.5 font-mono text-xs">
                    {stack}
                    <button
                      type="button"
                      aria-label={`Hapus ${stack}`}
                      onClick={() => setStacks(stacks.filter((item) => item !== stack))}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
                <input
                  id="stack_input"
                  value={stackInput}
                  maxLength={40}
                  onChange={(event) => setStackInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter") return
                    event.preventDefault()
                    addStack()
                  }}
                  onBlur={addStack}
                  placeholder={stacks.length === 0 ? "Laravel" : ""}
                  className="min-w-24 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
            </FormField>

            <FormField label="Gambar" htmlFor="images" hint="JPG, PNG, atau WebP. Maksimal 4 MB per gambar">
              {existingImages.length > 0 && (
                <ul className="grid grid-cols-4 gap-2">
                  {existingImages.map((url) => (
                    <li key={url} className="relative aspect-square overflow-hidden rounded-md border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="" className="size-full object-cover" />
                      <button
                        type="button"
                        aria-label="Hapus gambar"
                        onClick={() => setExistingImages(existingImages.filter((item) => item !== url))}
                        className="absolute right-1 top-1 flex size-6 items-center justify-center rounded bg-black/70 text-white transition-colors hover:bg-black"
                      >
                        <X className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <Input id="images" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple />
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
