import type { AdminSupabase } from '@/utils/admin-action'

const BUCKET = 'portofolio_files'

// Tipe yang diterima → ekstensi file yang disimpan. Ekstensi tidak pernah diambil dari nama file kiriman.
export const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
export const ICON_TYPES = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
  'image/svg+xml': 'svg',
}
export const PDF_TYPES = { 'application/pdf': 'pdf' }

export function formFiles(form: FormData, key: string) {
  return form.getAll(key).filter((item): item is File => item instanceof File && item.size > 0)
}

/** Upload ke bucket publik setelah cek tipe dan ukuran di server (atribut `accept` di browser bisa dilewati). */
export async function uploadPublicFile(
  supabase: AdminSupabase,
  file: File,
  prefix: string,
  types: Record<string, string>,
  maxMb: number
) {
  const extension = types[file.type]
  if (!extension) throw new Error(`${file.name}: format file tidak didukung`)
  if (file.size > maxMb * 1024 * 1024) throw new Error(`${file.name}: ukuran melebihi ${maxMb} MB`)

  const path = `${prefix}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${extension}`
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type })
  if (error) throw new Error(`Gagal mengunggah ${file.name}: ${error.message}`)

  return supabase.storage.from(BUCKET).getPublicUrl(data.path).data.publicUrl
}

/** Hapus file bucket berdasarkan URL publiknya. Gagal menghapus tidak membatalkan aksi utamanya. */
export async function removePublicFiles(supabase: AdminSupabase, urls: string[]) {
  const paths = urls
    .map((url) => url.split(`/object/public/${BUCKET}/`)[1])
    .filter(Boolean)
    .map(decodeURIComponent)
  if (paths.length) await supabase.storage.from(BUCKET).remove(paths)
}
