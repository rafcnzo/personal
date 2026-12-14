'use client'

import { useActionState, useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Input } from "@/components/ui/input"
import { login } from "@/app/login/actions"
import { FormField } from "@/components/admin/form-field"
import { SubmitButton } from "@/components/submit-button"

export function LoginForm({ notice }: { notice?: string }) {
  const [error, formAction] = useActionState(login, null)
  const [showPassword, setShowPassword] = useState(false)

  return (
    <form action={formAction} className="space-y-6 rounded-xl border bg-background p-6">
      <h1 className="text-xl font-medium tracking-tight">Masuk</h1>

      {(error || notice) && (
        <p role="alert" className={error ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
          {error || notice}
        </p>
      )}

      <FormField label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="username" required autoFocus />
      </FormField>

      <FormField label="Password" htmlFor="password">
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            className="pr-10"
          />
          <button
            type="button"
            aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((shown) => !shown)}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground"
          >
            {showPassword ? <EyeOff className="size-4" strokeWidth={1.5} /> : <Eye className="size-4" strokeWidth={1.5} />}
          </button>
        </div>
      </FormField>

      <SubmitButton className="w-full" pendingLabel="Memeriksa">
        Masuk
      </SubmitButton>
    </form>
  )
}
