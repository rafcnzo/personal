'use server'

import { adminAction, httpUrl, text, throwIf } from '@/utils/admin-action'
import { PDF_TYPES, formFiles, uploadPublicFile } from '@/utils/upload'

export async function updateBiodata(form: FormData) {
  return adminAction('Profil diperbarui', async (supabase) => {
    const email = text(form, 'email', 'Email', { required: true })
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Email tidak valid')

    const [cv] = formFiles(form, 'cv_file')
    throwIf(
      (
        await supabase
          .from('biodata')
          .update({
            name: text(form, 'name', 'Nama', { required: true }),
            role: text(form, 'role', 'Posisi', { required: true }),
            description: text(form, 'description', 'Deskripsi', { required: true, max: 2000 }),
            email,
            telepon: text(form, 'telepon', 'Telepon', { max: 30 }),
            github_url: httpUrl(form, 'github_url', 'URL GitHub'),
            linkedin_url: httpUrl(form, 'linkedin_url', 'URL LinkedIn'),
            // CV lama dibiarkan di storage: tautannya mungkin sudah tersebar
            ...(cv && { cv_path: await uploadPublicFile(supabase, cv, 'cv', PDF_TYPES, 5) }),
          })
          .eq('id', 1)
      ).error
    )
  })
}
