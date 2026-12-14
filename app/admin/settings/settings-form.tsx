'use client'

import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { notify } from "@/components/admin/delete-button"
import { FormField } from "@/components/admin/form-field"
import { SubmitButton } from "@/components/submit-button"
import { updateBiodata } from "./actions"

export type Biodata = {
  name: string | null
  role: string | null
  description: string | null
  email: string | null
  telepon: string | null
  github_url: string | null
  linkedin_url: string | null
  cv_path: string | null
}

export function SettingsForm({ biodata }: { biodata: Biodata }) {
  return (
    <form action={async (formData) => void (await notify(updateBiodata(formData)))} className="max-w-3xl space-y-10">
      <section className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <FormField label="Nama lengkap" htmlFor="name">
            <Input id="name" name="name" defaultValue={biodata.name ?? ""} required maxLength={200} />
          </FormField>
          <FormField label="Posisi" htmlFor="role">
            <Input id="role" name="role" defaultValue={biodata.role ?? ""} required maxLength={200} />
          </FormField>
        </div>
        <FormField label="Deskripsi singkat" htmlFor="description" hint="Tampil di bagian atas halaman utama">
          <Textarea id="description" name="description" defaultValue={biodata.description ?? ""} rows={5} required maxLength={2000} />
        </FormField>
      </section>

      <section className="space-y-6 border-t pt-8">
        <h2 className="text-base font-medium">Kontak</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <FormField label="Email" htmlFor="email">
            <Input id="email" name="email" type="email" defaultValue={biodata.email ?? ""} required />
          </FormField>
          <FormField label="Telepon" htmlFor="telepon">
            <Input id="telepon" name="telepon" type="tel" defaultValue={biodata.telepon ?? ""} maxLength={30} />
          </FormField>
          <FormField label="URL GitHub" htmlFor="github_url">
            <Input id="github_url" name="github_url" type="url" defaultValue={biodata.github_url ?? ""} placeholder="https://github.com/" />
          </FormField>
          <FormField label="URL LinkedIn" htmlFor="linkedin_url">
            <Input id="linkedin_url" name="linkedin_url" type="url" defaultValue={biodata.linkedin_url ?? ""} placeholder="https://linkedin.com/in/" />
          </FormField>
        </div>
      </section>

      <section className="space-y-6 border-t pt-8">
        <h2 className="text-base font-medium">CV</h2>
        <FormField label="Unggah CV baru" htmlFor="cv_file" hint="PDF, maksimal 5 MB. Kosongkan bila tidak diganti">
          <Input id="cv_file" name="cv_file" type="file" accept="application/pdf" />
        </FormField>
        {biodata.cv_path && /^https?:\/\//i.test(biodata.cv_path) && (
          <p className="text-sm text-muted-foreground">
            CV saat ini:{" "}
            <a href={biodata.cv_path} target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">
              buka PDF
            </a>
          </p>
        )}
      </section>

      <div className="border-t pt-6">
        <SubmitButton>Simpan profil</SubmitButton>
      </div>
    </form>
  )
}
