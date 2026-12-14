'use client'

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { notify } from "@/components/admin/delete-button"
import { FormField } from "@/components/admin/form-field"
import { SubmitButton } from "@/components/submit-button"
import { updateAppearance } from "./actions"

export type SiteSettings = {
  title: string | null
  theme_color: string | null
  favicon_url: string | null
}

export function AppearanceForm({ settings }: { settings: SiteSettings }) {
  const [color, setColor] = useState(settings.theme_color || "#10b981")

  return (
    <form action={async (formData) => void (await notify(updateAppearance(formData)))} className="max-w-2xl space-y-6">
      <FormField label="Judul situs" htmlFor="title" hint="Teks di tab browser dan hasil pencarian">
        <Input id="title" name="title" defaultValue={settings.title ?? ""} required maxLength={200} />
      </FormField>

      <FormField label="Warna tema" htmlFor="theme_color" hint="Warna utama untuk tombol dan aksen situs">
        <div className="flex items-center gap-3">
          <input
            id="theme_color"
            name="theme_color"
            type="color"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            className="size-9 cursor-pointer rounded-md border border-input bg-transparent p-1"
          />
          <span className="font-mono text-sm uppercase tabular-nums">{color}</span>
        </div>
      </FormField>

      <FormField
        label="Ikon situs (favicon)"
        htmlFor="favicon_file"
        hint="Persegi 1:1. PNG atau ICO disarankan, maksimal 3 MB. Kosongkan bila tidak diganti"
      >
        <div className="flex items-center gap-3">
          {settings.favicon_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={settings.favicon_url} alt="Ikon saat ini" className="size-9 shrink-0 rounded-md border object-contain p-1" />
          )}
          <Input
            id="favicon_file"
            name="favicon_file"
            type="file"
            accept="image/png,image/jpeg,image/x-icon,image/svg+xml"
          />
        </div>
      </FormField>

      <div className="border-t pt-6">
        <SubmitButton>Simpan tampilan</SubmitButton>
      </div>
    </form>
  )
}
