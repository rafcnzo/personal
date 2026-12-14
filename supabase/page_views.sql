-- Tabel kunjungan untuk menu Analitik. Jalankan sekali di Supabase → SQL Editor.
-- SEBELUM menjalankan: ganti GANTI_DENGAN_EMAIL_ADMIN di bawah dengan email login panel admin.

create table public.page_views (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  path text not null check (char_length(path) <= 300),
  referrer text check (char_length(referrer) <= 300),
  ip text check (char_length(ip) <= 45),
  visitor_id text not null check (char_length(visitor_id) <= 64),
  country text check (char_length(country) <= 2),
  region text check (char_length(region) <= 100),
  city text check (char_length(city) <= 100),
  device text check (device in ('desktop', 'mobile', 'tablet')),
  browser text check (char_length(browser) <= 30)
);

create index page_views_created_at_idx on public.page_views (created_at desc);

alter table public.page_views enable row level security;

-- Situs publik (kunci anon) hanya boleh menambah baris, tidak bisa membaca, mengubah, atau menghapus
create policy "Situs publik mencatat kunjungan"
  on public.page_views for insert to anon
  with check (true);

-- Tabel ini berisi IP pengunjung: hanya akun admin yang boleh membacanya, bukan semua akun yang login
create policy "Hanya admin yang membaca kunjungan"
  on public.page_views for select to authenticated
  using ((auth.jwt() ->> 'email') = 'GANTI_DENGAN_EMAIL_ADMIN');
