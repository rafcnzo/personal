import { LoginForm } from "@/components/login-form"

export const metadata = { title: "Masuk" }

// Hanya kode yang dikenal yang ditampilkan: teks dari URL tidak pernah dirender apa adanya
const NOTICES: Record<string, string> = {
  idle: "Kamu keluar otomatis karena 60 menit tanpa aktivitas",
  expired: "Sesi berakhir setelah 24 jam. Masuk lagi untuk melanjutkan",
  forbidden: "Akun ini tidak punya akses ke panel admin",
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>
}) {
  const { reason } = await searchParams

  return (
    <main className="flex min-h-svh items-center justify-center bg-muted p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8">
          <p className="text-lg font-medium tracking-tight">Rafcnzo</p>
          <p className="font-mono text-xs text-muted-foreground">panel admin</p>
        </div>
        <LoginForm notice={typeof reason === "string" ? NOTICES[reason] : undefined} />
      </div>
    </main>
  )
}
