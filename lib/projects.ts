// Nilai status disimpan apa adanya di database; labelnya saja yang berbahasa Indonesia
export const PROJECT_STATUSES = ["Draft", "In Progress", "Completed"] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  Draft: "Draf",
  "In Progress": "Dikerjakan",
  Completed: "Selesai",
}

export type Project = {
  id: number
  created_at: string
  title: string | null
  category: string | null
  status: string | null
  image_path: string | null
  url_link: string | null
  description: string | null
  stack: unknown
}

/** Kolom image_path berisi JSON array URL */
export function parseImagePaths(value: string | null | undefined): string[] {
  if (!value?.trim()) return []
  try {
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter((url): url is string => typeof url === "string") : []
  } catch {
    return []
  }
}

/** Kolom stack berisi array, atau objek lama berbentuk { tech: [...] } */
export function parseStack(stack: unknown): string[] {
  const list = Array.isArray(stack) ? stack : (stack as { tech?: unknown } | null)?.tech
  return Array.isArray(list) ? list.filter((item): item is string => typeof item === "string") : []
}
