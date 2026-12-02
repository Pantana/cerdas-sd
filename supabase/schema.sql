-- ============================================================================
-- CerdasSD & MI — Skema Database Supabase (Mode Tanpa Login Email)
-- Tabel: students, quiz_attempts, student_badges, svg_illustrations
-- Jalankan langsung pada Supabase SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. PROFIL SISWA (Identitas unik berdasarkan normalisasi nama lengkap)
create table if not exists public.students (
  student_key text primary key,
  display_name text not null,
  school_track text not null default 'SD' check (school_track in ('SD', 'MI')),
  grade integer not null default 1 check (grade between 1 and 6),
  total_stars integer not null default 0,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_active_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_students_track_grade
  on public.students (school_track, grade);

create index if not exists idx_students_display_name
  on public.students (display_name);

-- 2. RIWAYAT PENGERJAAN & NILAI SISWA
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  student_key text not null references public.students (student_key) on delete cascade,
  display_name text not null,
  school_track text not null check (school_track in ('SD', 'MI')),
  grade integer not null check (grade between 1 and 6),
  subject text not null,
  session_number integer not null default 1,
  score integer not null check (score between 0 and 100),
  stars_earned integer not null check (stars_earned between 1 and 3),
  correct_count integer not null default 0,
  total_questions integer not null default 0,
  weak_topics jsonb not null default '[]'::jsonb,
  wrong_questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_quiz_attempts_student_key
  on public.quiz_attempts (student_key, created_at desc);

create index if not exists idx_quiz_attempts_filter
  on public.quiz_attempts (school_track, grade, subject, created_at desc);

-- 3. LENCANA (BADGE) GAMIFIKASI SISWA
create table if not exists public.student_badges (
  id uuid primary key default gen_random_uuid(),
  student_key text not null references public.students (student_key) on delete cascade,
  badge_code text not null,
  badge_title text not null,
  badge_description text not null default '',
  subject text,
  earned_at timestamptz not null default now(),
  unique (student_key, badge_code)
);

create index if not exists idx_student_badges_student_key
  on public.student_badges (student_key, earned_at desc);

-- 4. BANK ILUSTRASI SVG (Dapat dipanggil ulang oleh soal lewat illustration_id / slug)
create table if not exists public.svg_illustrations (
  slug text primary key,
  title text not null,
  subject text not null,
  grade integer check (grade between 1 and 6),
  tags text[] not null default '{}',
  svg_code text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_svg_illustrations_subject_grade
  on public.svg_illustrations (subject, grade);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) UNTUK MODE TANPA LOGIN EMAIL
-- ============================================================================
alter table public.students enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.student_badges enable row level security;
alter table public.svg_illustrations enable row level security;

-- Policy tabel students
drop policy if exists "students_public_select" on public.students;
create policy "students_public_select" on public.students
  for select to anon, authenticated using (true);

drop policy if exists "students_public_insert" on public.students;
create policy "students_public_insert" on public.students
  for insert to anon, authenticated with check (true);

drop policy if exists "students_public_update" on public.students;
create policy "students_public_update" on public.students
  for update to anon, authenticated using (true) with check (true);

drop policy if exists "students_public_delete" on public.students;
create policy "students_public_delete" on public.students
  for delete to anon, authenticated using (true);

-- Policy tabel quiz_attempts
drop policy if exists "quiz_attempts_public_select" on public.quiz_attempts;
create policy "quiz_attempts_public_select" on public.quiz_attempts
  for select to anon, authenticated using (true);

drop policy if exists "quiz_attempts_public_insert" on public.quiz_attempts;
create policy "quiz_attempts_public_insert" on public.quiz_attempts
  for insert to anon, authenticated with check (true);

drop policy if exists "quiz_attempts_public_delete" on public.quiz_attempts;
create policy "quiz_attempts_public_delete" on public.quiz_attempts
  for delete to anon, authenticated using (true);

-- Policy tabel student_badges
drop policy if exists "student_badges_public_select" on public.student_badges;
create policy "student_badges_public_select" on public.student_badges
  for select to anon, authenticated using (true);

drop policy if exists "student_badges_public_insert" on public.student_badges;
create policy "student_badges_public_insert" on public.student_badges
  for insert to anon, authenticated with check (true);

drop policy if exists "student_badges_public_delete" on public.student_badges;
create policy "student_badges_public_delete" on public.student_badges
  for delete to anon, authenticated using (true);

-- Policy tabel svg_illustrations
drop policy if exists "svg_illustrations_public_select" on public.svg_illustrations;
create policy "svg_illustrations_public_select" on public.svg_illustrations
  for select to anon, authenticated using (true);

drop policy if exists "svg_illustrations_public_insert" on public.svg_illustrations;
create policy "svg_illustrations_public_insert" on public.svg_illustrations
  for insert to anon, authenticated with check (true);

drop policy if exists "svg_illustrations_public_update" on public.svg_illustrations;
create policy "svg_illustrations_public_update" on public.svg_illustrations
  for update to anon, authenticated using (true) with check (true);

drop policy if exists "svg_illustrations_public_delete" on public.svg_illustrations;
create policy "svg_illustrations_public_delete" on public.svg_illustrations
  for delete to anon, authenticated using (true);

-- Izin akses tabel untuk role anon dan authenticated (wajib pada proyek Supabase baru)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.students to anon, authenticated;
grant select, insert, update, delete on table public.quiz_attempts to anon, authenticated;
grant select, insert, update, delete on table public.student_badges to anon, authenticated;
grant select, insert, update, delete on table public.svg_illustrations to anon, authenticated;

-- ============================================================================
-- DATA AWAL: 5 CONTOH ILUSTRASI SVG EDUKATIF (SD & MI)
-- ============================================================================
insert into public.svg_illustrations (slug, title, subject, grade, tags, svg_code)
values
(
  'segitiga-siku-siku',
  'Segitiga Siku-Siku (Alas 6 cm, Tinggi 4 cm)',
  'Matematika',
  4,
  array['bangun-datar', 'segitiga', 'luas', 'siku-siku'],
  '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#EBF7FF" stroke="#BAE6FD" stroke-width="2"/><polygon points="85,155 245,155 85,45" fill="#38BDF8" fill-opacity="0.35" stroke="#0369A1" stroke-width="3" stroke-linejoin="round"/><rect x="85" y="139" width="16" height="16" fill="none" stroke="#0F172A" stroke-width="2"/><text x="165" y="178" text-anchor="middle" font-size="14" font-weight="bold" fill="#0F172A">Alas = 6 cm</text><text x="45" y="104" text-anchor="middle" font-size="14" font-weight="bold" fill="#0F172A">4 cm</text><text x="190" y="92" text-anchor="middle" font-size="12" font-weight="bold" fill="#0369A1">Sisi miring</text></svg>'
),
(
  'bagian-tumbuhan-dasar',
  'Diagram Bagian Tumbuhan Bernomor 1-4',
  'IPAS',
  4,
  array['tumbuhan', 'akar', 'batang', 'daun', 'bunga'],
  '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#E9FBF3" stroke="#A7F3D0" stroke-width="2"/><rect x="16" y="146" width="288" height="40" rx="8" fill="#D6B48C"/><line x1="150" y1="62" x2="150" y2="148" stroke="#15803D" stroke-width="7" stroke-linecap="round"/><ellipse cx="122" cy="105" rx="22" ry="11" transform="rotate(-22 122 105)" fill="#22C55E" stroke="#14532D" stroke-width="2"/><ellipse cx="178" cy="96" rx="22" ry="11" transform="rotate(20 178 96)" fill="#22C55E" stroke="#14532D" stroke-width="2"/><circle cx="150" cy="46" r="14" fill="#F43F5E" stroke="#9F1239" stroke-width="2"/><circle cx="150" cy="46" r="6" fill="#FACC15"/><path d="M150 148 Q132 162 118 176 M150 148 Q150 166 146 180 M150 148 Q168 162 184 176" fill="none" stroke="#78350F" stroke-width="3" stroke-linecap="round"/><circle cx="222" cy="44" r="13" fill="#0369A1"/><text x="222" y="49" text-anchor="middle" font-size="13" font-weight="bold" fill="#FFFFFF">1</text><line x1="168" y1="45" x2="207" y2="45" stroke="#0F172A" stroke-width="2"/><circle cx="228" cy="94" r="13" fill="#0369A1"/><text x="228" y="99" text-anchor="middle" font-size="13" font-weight="bold" fill="#FFFFFF">2</text><line x1="200" y1="95" x2="213" y2="95" stroke="#0F172A" stroke-width="2"/><circle cx="96" cy="126" r="13" fill="#0369A1"/><text x="96" y="131" text-anchor="middle" font-size="13" font-weight="bold" fill="#FFFFFF">3</text><line x1="111" y1="126" x2="145" y2="126" stroke="#0F172A" stroke-width="2"/><circle cx="226" cy="166" r="13" fill="#0369A1"/><text x="226" y="171" text-anchor="middle" font-size="13" font-weight="bold" fill="#FFFFFF">4</text><line x1="184" y1="166" x2="211" y2="166" stroke="#0F172A" stroke-width="2"/></svg>'
),
(
  'pola-lantai-tari-dasar',
  'Pola Lantai Tari Garis Lurus & Diagonal',
  'Seni Tari',
  5,
  array['seni-tari', 'pola-lantai', 'diagonal', 'kelompok'],
  '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#FFF7D6" stroke="#FCD34D" stroke-width="2"/><rect x="26" y="28" width="268" height="132" rx="10" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2" stroke-dasharray="6 4"/><line x1="65" y1="138" x2="255" y2="50" stroke="#0284C7" stroke-width="3" stroke-dasharray="5 5"/><circle cx="65" cy="138" r="11" fill="#0369A1"/><circle cx="112" cy="116" r="11" fill="#0369A1"/><circle cx="160" cy="94" r="11" fill="#0369A1"/><circle cx="208" cy="72" r="11" fill="#0369A1"/><circle cx="255" cy="50" r="11" fill="#0369A1"/><text x="160" y="182" text-anchor="middle" font-size="13" font-weight="bold" fill="#0F172A">Arah Penonton (Depan Panggung)</text></svg>'
),
(
  'tata-cara-wudhu-ringkas',
  'Alur Urutan Rukun Wudu Bernomor',
  'Fikih',
  2,
  array['fikih', 'pai', 'wudu', 'taharah', 'urutan'],
  '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#EBF7FF" stroke="#7DD3FC" stroke-width="2"/><rect x="20" y="34" width="84" height="52" rx="10" fill="#FFFFFF" stroke="#0369A1" stroke-width="2"/><text x="62" y="55" text-anchor="middle" font-size="12" font-weight="bold" fill="#0369A1">1. Niat &amp;</text><text x="62" y="73" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">Basuh Muka</text><path d="M106 60 L118 60" stroke="#0F172A" stroke-width="2.5"/><rect x="120" y="34" width="84" height="52" rx="10" fill="#FFFFFF" stroke="#0369A1" stroke-width="2"/><text x="162" y="55" text-anchor="middle" font-size="12" font-weight="bold" fill="#0369A1">2. Tangan</text><text x="162" y="73" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">Sampai Siku</text><path d="M206 60 L218 60" stroke="#0F172A" stroke-width="2.5"/><rect x="220" y="34" width="80" height="52" rx="10" fill="#FEF3C7" stroke="#B45309" stroke-width="2.5"/><text x="260" y="55" text-anchor="middle" font-size="13" font-weight="bold" fill="#B45309">3. ?</text><text x="260" y="73" text-anchor="middle" font-size="11" font-weight="bold" fill="#0F172A">Langkah ke-3</text><rect x="70" y="114" width="180" height="52" rx="10" fill="#FFFFFF" stroke="#047857" stroke-width="2"/><text x="160" y="136" text-anchor="middle" font-size="12" font-weight="bold" fill="#047857">4. Basuh Kaki s.d. Mata Kaki</text><text x="160" y="154" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">&amp; Tertib (Berurutan)</text></svg>'
),
(
  'lapangan-gerak-lokomotor',
  'Lintasan Lari & Lompat Gerak Lokomotor',
  'PJOK',
  3,
  array['pjok', 'lokomotor', 'lari', 'lintasan'],
  '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#E9FBF3" stroke="#6EE7B7" stroke-width="2"/><rect x="24" y="56" width="272" height="88" rx="12" fill="#FFFFFF" stroke="#047857" stroke-width="2.5"/><line x1="52" y1="56" x2="52" y2="144" stroke="#0369A1" stroke-width="3"/><line x1="268" y1="56" x2="268" y2="144" stroke="#E11D48" stroke-width="3"/><path d="M62 100 L125 100 Q155 68 185 100 L252 100" fill="none" stroke="#0284C7" stroke-width="3.5" stroke-dasharray="6 4"/><polygon points="258,100 246,93 246,107" fill="#0284C7"/><text x="52" y="44" text-anchor="middle" font-size="12" font-weight="bold" fill="#0369A1">START</text><text x="268" y="44" text-anchor="middle" font-size="12" font-weight="bold" fill="#E11D48">FINISH</text><text x="160" y="172" text-anchor="middle" font-size="13" font-weight="bold" fill="#0F172A">Berpindah dari titik A ke titik B</text></svg>'
)
on conflict (slug) do nothing;
