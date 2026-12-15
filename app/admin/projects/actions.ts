'use server'

import { adminAction, httpUrl, int, oneOf, text, throwIf, type AdminSupabase } from '@/utils/admin-action'
import { IMAGE_TYPES, formFiles, removePublicFiles, uploadPublicFile } from '@/utils/upload'
import { PROJECT_STATUSES, parseImagePaths } from '@/lib/projects'

function projectFields(form: FormData) {
  let stack: unknown = []
  try {
    stack = JSON.parse(text(form, 'stack', 'Tech stack', { max: 2000 }) || '[]')
  } catch {
    throw new Error('Tech stack tidak valid')
  }
  if (!Array.isArray(stack) || stack.length > 30 || stack.some((item) => typeof item !== 'string' || item.length > 40)) {
    throw new Error('Tech stack tidak valid')
  }

  return {
    title: text(form, 'title', 'Judul', { required: true }),
    category: text(form, 'category', 'Kategori', { required: true, max: 80 }),
    status: oneOf(form, 'status', 'Status', PROJECT_STATUSES),
    url_link: httpUrl(form, 'url_link', 'Tautan'),
    description: text(form, 'description', 'Deskripsi', { max: 2000 }) || null,
    stack: stack as string[],
  }
}

function uploadImages(supabase: AdminSupabase, form: FormData) {
  return Promise.all(
    formFiles(form, 'images').map((file) => uploadPublicFile(supabase, file, 'projects/image', IMAGE_TYPES, 4))
  )
}

const toImagePath = (urls: string[]) => (urls.length ? JSON.stringify(urls) : null)

export async function createProject(form: FormData) {
  return adminAction('Proyek ditambahkan', async (supabase) => {
    const fields = projectFields(form)
    const image_path = toImagePath(await uploadImages(supabase, form))
    throwIf((await supabase.from('projects').insert({ ...fields, image_path })).error)
  })
}

export async function updateProject(form: FormData) {
  return adminAction('Proyek diperbarui', async (supabase) => {
    const id = int(form.get('id'), 'ID proyek')
    const fields = projectFields(form)

    const { data: current, error } = await supabase.from('projects').select('image_path').eq('id', id).single()
    throwIf(error)
    const currentUrls = parseImagePaths(current?.image_path)
    // Hanya gambar yang memang milik proyek ini yang boleh dipertahankan, bukan URL sembarang dari form
    const requested = parseImagePaths(text(form, 'existing_images', 'Gambar', { max: 20000 }))
    const kept = currentUrls.filter((url) => requested.includes(url))

    const image_path = toImagePath([...kept, ...(await uploadImages(supabase, form))])
    throwIf((await supabase.from('projects').update({ ...fields, image_path }).eq('id', id)).error)
    await removePublicFiles(supabase, currentUrls.filter((url) => !kept.includes(url)))
  })
}

export async function deleteProject(id: number) {
  return adminAction('Proyek dihapus', async (supabase) => {
    const projectId = int(id, 'ID proyek')
    const { data: project } = await supabase.from('projects').select('image_path').eq('id', projectId).single()
    throwIf((await supabase.from('projects').delete().eq('id', projectId)).error)
    await removePublicFiles(supabase, parseImagePaths(project?.image_path))
  })
}
