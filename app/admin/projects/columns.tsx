"use client"

import { Fragment } from "react"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpRight } from "lucide-react"
import { DeleteButton } from "@/components/admin/delete-button"
import { ProjectSheet } from "@/components/admin/project-sheet"
import { StatusDot } from "@/components/admin/status-dot"
import { parseImagePaths, parseStack, type Project } from "@/lib/projects"
import { deleteProject } from "./actions"

const empty = <span className="text-muted-foreground">—</span>

export const columns: ColumnDef<Project>[] = [
  {
    accessorKey: "title",
    header: "Judul",
    cell: ({ row }) => (
      <div className="w-64 whitespace-normal">
        <p className="font-medium">{row.original.title || "Tanpa judul"}</p>
        <p className="text-xs text-muted-foreground">{row.original.category || "Tanpa kategori"}</p>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusDot status={row.original.status} />,
  },
  {
    accessorKey: "image_path",
    header: "Gambar",
    cell: ({ row }) => {
      const urls = parseImagePaths(row.original.image_path)
      if (urls.length === 0) return empty
      return (
        <div className="flex items-center gap-1">
          {urls.slice(0, 3).map((url) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={url} src={url} alt="" className="size-9 rounded-md border object-cover" />
          ))}
          {urls.length > 3 && (
            <span className="pl-1 font-mono text-xs text-muted-foreground">+{urls.length - 3}</span>
          )}
        </div>
      )
    },
  },
  {
    accessorKey: "stack",
    header: "Tech stack",
    cell: ({ row }) => {
      const stack = parseStack(row.original.stack)
      if (stack.length === 0) return empty
      return (
        <p className="w-56 whitespace-normal font-mono text-xs leading-relaxed text-muted-foreground">
          {stack.map((item, index) => (
            <Fragment key={item}>
              <span className="whitespace-nowrap">{item}</span>
              {/* pemisah di luar span supaya baris hanya patah di antara nama teknologi */}
              {index < stack.length - 1 && " · "}
            </Fragment>
          ))}
        </p>
      )
    },
  },
  {
    accessorKey: "url_link",
    header: "Tautan",
    cell: ({ row }) => {
      const url = row.original.url_link
      // hanya http(s) yang dijadikan tautan; data lama belum tentu tervalidasi
      if (!url || !/^https?:\/\//i.test(url)) return empty
      return (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline"
        >
          Buka <ArrowUpRight className="size-4" strokeWidth={1.5} />
        </a>
      )
    },
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Aksi</span>,
    cell: ({ row }) => (
      <div className="flex justify-end gap-1">
        <ProjectSheet project={row.original} />
        <DeleteButton
          id={row.original.id}
          action={deleteProject}
          label="proyek"
          description="Proyek beserta gambarnya dihapus permanen dan tidak bisa dikembalikan."
        />
      </div>
    ),
  },
]
