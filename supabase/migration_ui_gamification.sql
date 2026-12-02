-- ============================================================================
-- Migrasi Aditif Gamifikasi UI & Toko Bintang (CerdasSD & MI)
-- Menambahkan kolom avatar, tema warna, saldo bintang terpakai, dan item terbuka
-- pada tabel public.students TANPA menghapus data siswa atau nilai eksisting.
-- Jalankan langsung di Supabase Dashboard > SQL Editor.
-- ============================================================================

alter table public.students
  add column if not exists spent_stars integer not null default 0 check (spent_stars >= 0);

alter table public.students
  add column if not exists avatar_id text not null default 'cat';

alter table public.students
  add column if not exists theme_id text not null default 'default_ceria';

alter table public.students
  add column if not exists unlocked_items jsonb not null default '["avatar:cat","avatar:sd_student","theme:default_ceria"]'::jsonb;
