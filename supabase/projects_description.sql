-- Uraian proyek, tampil di sisi belakang lembar blueprint di situs portofolio.
-- Jalankan sekali di Supabase → SQL Editor SEBELUM men-deploy panel admin yang memakai kolom ini.

alter table public.projects
  add column if not exists description text check (char_length(description) <= 2000);
