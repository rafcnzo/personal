'use server'

import { adminAction, text, throwIf } from '@/utils/admin-action'
import { ICON_TYPES, formFiles, uploadPublicFile } from '@/utils/upload'

export async function updateAppearance(form: FormData) {
  return adminAction('Tampilan disimpan', async (supabase) => {
    const theme_color = text(form, 'theme_color', 'Warna tema', { required: true })
    if (!/^#[0-9a-f]{6}$/i.test(theme_color)) throw new Error('Warna tema tidak valid')

    const [favicon] = formFiles(form, 'favicon_file')
    throwIf(
      (
        await supabase
          .from('site_settings')
          .update({
            title: text(form, 'title', 'Judul situs', { required: true }),
            theme_color,
            ...(favicon && { favicon_url: await uploadPublicFile(supabase, favicon, 'favicon', ICON_TYPES, 3) }),
          })
          .eq('id', 1)
      ).error
    )
  })
}
