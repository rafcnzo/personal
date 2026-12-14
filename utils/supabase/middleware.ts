import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { ACTIVITY_COOKIE, ACTIVITY_COOKIE_OPTIONS, activityCookie, checkSession, isAdminEmail } from '@/utils/session'

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )

  // Token yang di-refresh Supabase ada di `response`; ikutkan ke setiap redirect
  const redirectTo = (path: string, reason?: string) => {
    const url = new URL(path, request.url)
    if (reason) url.searchParams.set('reason', reason)
    const redirect = NextResponse.redirect(url)
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
    return redirect
  }

  const endSession = async (reason: string) => {
    // scope local: hanya browser ini yang keluar; sesi di perangkat lain tidak ikut dicabut
    await supabase.auth.signOut({ scope: 'local' })
    const redirect = redirectTo('/login', reason)
    // signOut tidak menghapus cookie bila Supabase tak terjangkau; hapus paksa supaya tidak berputar di /login
    request.cookies.getAll().forEach(({ name }) => name.startsWith('sb-') && redirect.cookies.delete(name))
    redirect.cookies.delete(ACTIVITY_COOKIE)
    return redirect
  }

  // getClaims memverifikasi tanda tangan JWT secara lokal (dan me-refresh token yang kedaluwarsa).
  // Sesi yang dicabut di server masih lolos di sini sampai tokennya habis; requireAdmin yang menolaknya.
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  const { pathname } = request.nextUrl

  if (!claims) return pathname === '/login' ? response : redirectTo('/login')
  if (!isAdminEmail(claims.email)) return endSession('forbidden')

  const now = Date.now()
  const session = checkSession(claims.amr, request.cookies.get(ACTIVITY_COOKIE)?.value, now)
  if (typeof session === 'string') return endSession(session)

  // Setiap request dari admin yang masih login memperpanjang batas diam
  const activity = activityCookie(session.startedAt, now)
  // /login tidak dialihkan ke /admin: untuk sesi yang sudah dicabut, halaman admin mengirim balik ke /login
  // dan keduanya akan saling melempar tanpa henti
  if (pathname === '/') {
    const redirect = redirectTo('/admin')
    redirect.cookies.set(ACTIVITY_COOKIE, activity, ACTIVITY_COOKIE_OPTIONS)
    return redirect
  }
  response.cookies.set(ACTIVITY_COOKIE, activity, ACTIVITY_COOKIE_OPTIONS)
  return response
}
