import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/utils/supabase/server'

export type ActionResult = { success: boolean; message: string }
export type AdminSupabase = Awaited<ReturnType<typeof requireAdmin>>['supabase']

/**
 * Pembungkus semua server action admin: cek login, jalankan, lalu kembalikan hasil sebagai data.
 * Error tidak dilempar ke browser karena Next menyamarkan pesannya di production.
 */
export async function adminAction(done: string, run: (supabase: AdminSupabase) => Promise<void>): Promise<ActionResult> {
  const { supabase } = await requireAdmin()
  try {
    await run(supabase)
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Terjadi kesalahan' }
  }
  revalidatePath('/admin', 'layout')
  return { success: true, message: done }
}

/** Supabase mengembalikan error sebagai objek, bukan melempar */
export function throwIf(error: { message: string } | null) {
  if (error) throw new Error(error.message)
}

// ─── Validasi input form ────────────────────────────────────────────────────────

export function text(form: FormData, key: string, label: string, { required = false, max = 200 } = {}) {
  const raw = form.get(key)
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (required && !value) throw new Error(`${label} wajib diisi`)
  if (value.length > max) throw new Error(`${label} maksimal ${max} karakter`)
  return value
}

/** Hanya http(s): alamat ini dipasang sebagai tautan di situs publik, jadi `javascript:` harus ditolak */
export function httpUrl(form: FormData, key: string, label: string) {
  const value = text(form, key, label, { max: 500 })
  if (value && !/^https?:\/\/\S+$/i.test(value)) throw new Error(`${label} harus diawali http:// atau https://`)
  return value
}

export function oneOf<T extends string>(form: FormData, key: string, label: string, options: readonly T[]): T {
  const value = form.get(key)
  if (!options.includes(value as T)) throw new Error(`${label} tidak valid`)
  return value as T
}

export function int(value: unknown, label: string, min = 1, max = Number.MAX_SAFE_INTEGER) {
  const number = typeof value === 'number' ? value : Number(typeof value === 'string' && value.trim() ? value : NaN)
  if (!Number.isInteger(number) || number < min || number > max) throw new Error(`${label} tidak valid`)
  return number
}
