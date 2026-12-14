'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { ACTIVITY_COOKIE, ACTIVITY_COOKIE_OPTIONS, activityCookie, isAdminEmail } from '@/utils/session'

/** Mengembalikan pesan error untuk ditampilkan di form. Pesannya tetap, tidak pernah diambil dari URL. */
export async function login(_previous: string | null, formData: FormData): Promise<string | null> {
  const email = formData.get('email')
  const password = formData.get('password')
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return 'Isi email dan password'
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    return error.status === 429
      ? 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi'
      : 'Email atau password salah'
  }
  if (!isAdminEmail(data.user.email)) {
    await supabase.auth.signOut({ scope: 'local' })
    return 'Akun ini tidak punya akses ke panel admin'
  }

  const now = Date.now()
  ;(await cookies()).set(ACTIVITY_COOKIE, activityCookie(now, now), ACTIVITY_COOKIE_OPTIONS)
  revalidatePath('/', 'layout')
  redirect('/admin')
}

async function endSession(target: string): Promise<never> {
  const supabase = await createClient()
  // scope local: keluar di browser ini tidak mencabut sesi di perangkat lain
  await supabase.auth.signOut({ scope: 'local' })
  ;(await cookies()).delete(ACTIVITY_COOKIE)
  redirect(target)
}

export async function signOut() {
  await endSession('/login')
}

/** Dipanggil IdleLogout saat tab dibiarkan terbuka melewati batas diam */
export async function endIdleSession() {
  await endSession('/login?reason=idle')
}

/** Tanpa isi: request-nya sendiri yang memperpanjang cookie aktivitas lewat middleware */
export async function keepAlive() {}
