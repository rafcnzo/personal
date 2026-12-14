import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const dateFormat = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" })
const timeFormat = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" })

/** Satu format tanggal untuk seluruh panel, misalnya "14 Des 2026, 09.30" */
export function formatDateTime(value: string) {
  const date = new Date(value)
  return `${dateFormat.format(date)}, ${timeFormat.format(date)}`
}
