import {
  DEFAULT_AVATAR_ID,
  DEFAULT_THEME_ID,
  getStarBalance,
  isValidAvatarId,
  isValidThemeId,
  normalizeUnlockedItems,
  type AvatarId,
  type ThemeId,
} from "@/lib/gamification-catalog";
import type {
  EvaluationReportOutput,
  GeneratedQuestion,
  GradeLevel,
  SchoolTrack,
  SubjectName,
} from "@/types/agents";
import type {
  DigitalReportSummary,
  QuizAttemptRecord,
  StudentBadgeRecord,
  StudentProfile,
  SubjectReportStat,
  WeakTopicSummary,
  WrongQuestionSnapshot,
} from "@/types/student";

const ACTIVE_STUDENT_KEY = "cerdassd_active_student_v1";
const LOCAL_STUDENTS_KEY = "cerdassd_students_v1";
const LOCAL_ATTEMPTS_KEY = "cerdassd_attempts_v1";
const LOCAL_BADGES_KEY = "cerdassd_badges_v1";
const STORAGE_MODE_KEY = "cerdassd_storage_mode_v1";

export type StorageMode = "local" | "supabase";

export function readStorageMode(): StorageMode {
  if (typeof window === "undefined") return "local";
  try {
    const val = window.localStorage.getItem(STORAGE_MODE_KEY);
    return val === "supabase" ? "supabase" : "local";
  } catch {
    return "local";
  }
}

export function saveStorageMode(mode: StorageMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_MODE_KEY, mode);
  } catch {
    // Abaikan jika storage penuh
  }
}

export function isCloudSyncEnabled(): boolean {
  return readStorageMode() === "supabase";
}

export interface ActiveStudentSession {
  student_key: string;
  display_name: string;
  school_track: SchoolTrack;
  grade: GradeLevel;
}

export function normalizeDisplayName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export function toStudentKey(raw: string): string {
  return normalizeDisplayName(raw).toLowerCase();
}

function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getYesterdayDateString(date = new Date()): string {
  const prev = new Date(date);
  prev.setDate(prev.getDate() - 1);
  return getLocalDateString(prev);
}

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback UUID v4 valid (agar kompatibel dengan kolom PostgreSQL `id uuid` di HTTP non-HTTPS)
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export async function checkServerSupabaseStatus(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    const res = await fetch("/api/student/sync?resource=status", {
      cache: "no-store",
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { supabaseConfigured?: boolean };
    return Boolean(data.supabaseConfigured);
  } catch {
    return false;
  }
}

export interface BatchSyncSummary {
  ok: boolean;
  supabaseConfigured: boolean;
  syncedToSupabase: boolean;
  syncedStudents: number;
  syncedAttempts: number;
  syncedBadges: number;
  errors: string[];
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Mengunggah seluruh data siswa, nilai latihan, dan lencana yang masih tersimpan di localStorage
 * ke Supabase melalui server API (/api/student/sync). Aman dijalankan berulang kali (idempoten).
 */
export async function syncAllLocalDataToSupabase(): Promise<BatchSyncSummary> {
  if (typeof window === "undefined") {
    return {
      ok: false,
      supabaseConfigured: false,
      syncedToSupabase: false,
      syncedStudents: 0,
      syncedAttempts: 0,
      syncedBadges: 0,
      errors: [],
    };
  }

  const localStudents = Object.values(readLocalStudents());
  const rawAttempts = readLocalAttempts();
  const badgesByStudent = readLocalBadges();

  // Perbaiki ID lama non-UUID (misal "att-...") di localStorage menjadi UUID v4 valid
  // agar sinkronisasi ulang ke PostgreSQL tidak membuat duplikat ataupun gagal tipe UUID.
  let attemptsChanged = false;
  const normalizedAttempts = rawAttempts.map((a) => {
    if (UUID_REGEX.test(String(a.id ?? ""))) return a;
    attemptsChanged = true;
    return { ...a, id: createId() };
  });
  if (attemptsChanged) {
    writeLocalAttempts(normalizedAttempts);
  }

  if (localStudents.length === 0 && normalizedAttempts.length === 0) {
    const configured = await checkServerSupabaseStatus();
    return {
      ok: true,
      supabaseConfigured: configured,
      syncedToSupabase: configured,
      syncedStudents: 0,
      syncedAttempts: 0,
      syncedBadges: 0,
      errors: [],
    };
  }

  try {
    const res = await fetch("/api/student/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "sync_batch",
        students: localStudents,
        attempts: normalizedAttempts,
        badgesByStudent,
      }),
    });

    const data = (await res.json()) as Partial<BatchSyncSummary> & { error?: string };
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        supabaseConfigured: Boolean(data.supabaseConfigured),
        syncedToSupabase: false,
        syncedStudents: 0,
        syncedAttempts: 0,
        syncedBadges: 0,
        errors: [data.error || `Gagal sinkronisasi (HTTP ${res.status}).`],
      };
    }

    return {
      ok: true,
      supabaseConfigured: Boolean(data.supabaseConfigured),
      syncedToSupabase: Boolean(data.syncedToSupabase),
      syncedStudents: Number(data.syncedStudents ?? 0),
      syncedAttempts: Number(data.syncedAttempts ?? 0),
      syncedBadges: Number(data.syncedBadges ?? 0),
      errors: Array.isArray(data.errors) ? data.errors.map(String) : [],
    };
  } catch (err) {
    return {
      ok: false,
      supabaseConfigured: false,
      syncedToSupabase: false,
      syncedStudents: 0,
      syncedAttempts: 0,
      syncedBadges: 0,
      errors: [err instanceof Error ? err.message : "Koneksi ke server sinkronisasi gagal."],
    };
  }
}

// ============================================================================
// ACTIVE STUDENT SESSION (Browser)
// ============================================================================
export function readActiveStudent(): ActiveStudentSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_STUDENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveStudentSession>;
    if (!parsed.display_name || !parsed.student_key) return null;
    return {
      student_key: String(parsed.student_key),
      display_name: String(parsed.display_name),
      school_track: parsed.school_track === "MI" ? "MI" : "SD",
      grade: (Number(parsed.grade) >= 1 && Number(parsed.grade) <= 6
        ? Number(parsed.grade)
        : 4) as GradeLevel,
    };
  } catch {
    return null;
  }
}

export function saveActiveStudent(session: ActiveStudentSession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_STUDENT_KEY, JSON.stringify(session));
  } catch {
    // Abaikan jika storage penuh
  }
}

export function clearActiveStudent(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ACTIVE_STUDENT_KEY);
  } catch {
    // Abaikan
  }
}

// ============================================================================
// LOCAL STORAGE TABLES (Local-First)
// ============================================================================
function readLocalStudents(): Record<string, StudentProfile> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_STUDENTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, StudentProfile>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalStudents(map: Record<string, StudentProfile>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_STUDENTS_KEY, JSON.stringify(map));
  } catch {
    // Abaikan
  }
}

function readLocalAttempts(): QuizAttemptRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QuizAttemptRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalAttempts(list: QuizAttemptRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_ATTEMPTS_KEY, JSON.stringify(list));
  } catch {
    // Abaikan
  }
}

function readLocalBadges(): Record<string, StudentBadgeRecord[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_BADGES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, StudentBadgeRecord[]>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalBadges(map: Record<string, StudentBadgeRecord[]>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_BADGES_KEY, JSON.stringify(map));
  } catch {
    // Abaikan
  }
}

export function getLocalStudentProfile(studentKey: string): StudentProfile | null {
  const cleanKey = toStudentKey(studentKey);
  if (!cleanKey) return null;
  const students = readLocalStudents();
  return students[cleanKey] ?? null;
}

export function getLocalStudentBadges(studentKey: string): StudentBadgeRecord[] {
  const cleanKey = toStudentKey(studentKey);
  if (!cleanKey) return [];
  const all = readLocalBadges();
  return all[cleanKey] ?? [];
}

function mapRemoteStudentRow(
  row: Record<string, unknown>,
  localFallback?: StudentProfile | null
): StudentProfile {
  const remoteAvatar = isValidAvatarId(row.avatar_id)
    ? row.avatar_id
    : localFallback?.avatar_id && isValidAvatarId(localFallback.avatar_id)
      ? localFallback.avatar_id
      : DEFAULT_AVATAR_ID;
  const remoteTheme = isValidThemeId(row.theme_id)
    ? row.theme_id
    : localFallback?.theme_id && isValidThemeId(localFallback.theme_id)
      ? localFallback.theme_id
      : DEFAULT_THEME_ID;
  const remoteSpent =
    typeof row.spent_stars === "number"
      ? Math.max(0, row.spent_stars)
      : Math.max(0, Number(localFallback?.spent_stars ?? 0));
  const remoteUnlocked = Array.isArray(row.unlocked_items)
    ? normalizeUnlockedItems([
        ...row.unlocked_items,
        ...(localFallback?.unlocked_items ?? []),
      ])
    : normalizeUnlockedItems(localFallback?.unlocked_items);

  return {
    student_key: String(row.student_key),
    display_name: String(row.display_name),
    school_track: row.school_track === "MI" ? "MI" : "SD",
    grade: (Number(row.grade) >= 1 && Number(row.grade) <= 6
      ? Number(row.grade)
      : 4) as GradeLevel,
    total_stars: Number(row.total_stars ?? 0),
    spent_stars: remoteSpent,
    avatar_id: remoteAvatar,
    theme_id: remoteTheme,
    unlocked_items: remoteUnlocked,
    current_streak: Number(row.current_streak ?? 0),
    longest_streak: Number(row.longest_streak ?? 0),
    last_active_date: row.last_active_date ? String(row.last_active_date) : null,
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

/**
 * Cari profil siswa berdasarkan student_key (cek localStorage lalu server API /api/student/sync -> Supabase).
 * Berguna untuk mendeteksi kelas terdaftar siswa walaupun membuka dari perangkat baru.
 */
export async function lookupStudentProfile(
  studentKey: string
): Promise<StudentProfile | null> {
  const cleanKey = toStudentKey(studentKey);
  if (cleanKey.length < 2) return null;

  const local = getLocalStudentProfile(cleanKey);
  if (!isCloudSyncEnabled()) return local;

  try {
    if (typeof window !== "undefined") {
      const res = await fetch(
        `/api/student/sync?resource=student&key=${encodeURIComponent(cleanKey)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const payload = (await res.json()) as { student?: StudentProfile | null };
        if (payload.student) {
          const remote = mapRemoteStudentRow(
            payload.student as unknown as Record<string, unknown>,
            local
          );
          if (!local || remote.updated_at >= local.updated_at) {
            const map = readLocalStudents();
            map[cleanKey] = remote;
            writeLocalStudents(map);
            return remote;
          }
        }
      }
    }
  } catch {
    // Tetap gunakan profil lokal jika offline
  }

  return local;
}

export interface TeacherMutationResult {
  ok: boolean;
  supabaseSynced: boolean;
  warning?: string;
  error?: string;
}

async function callTeacherDataApi(
  payload: Record<string, unknown>
): Promise<TeacherMutationResult> {
  try {
    const res = await fetch("/api/teacher/data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      supabaseSynced?: boolean;
      supabaseWarning?: string;
      error?: string;
    };
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        supabaseSynced: false,
        error: data.error || "Gagal memproses perubahan data di server.",
      };
    }
    return {
      ok: true,
      supabaseSynced: Boolean(data.supabaseSynced),
      warning: data.supabaseWarning,
    };
  } catch {
    return {
      ok: true,
      supabaseSynced: false,
      warning: "Perubahan tersimpan lokal (server tidak terjangkau).",
    };
  }
}

export async function updateStudentClass(params: {
  studentKey: string;
  schoolTrack: SchoolTrack;
  grade: GradeLevel;
  pin: string;
}): Promise<TeacherMutationResult> {
  const cleanKey = toStudentKey(params.studentKey);
  if (!cleanKey) {
    return { ok: false, supabaseSynced: false, error: "Siswa tidak valid." };
  }

  const serverRes = await callTeacherDataApi({
    action: "update_student_grade",
    pin: params.pin,
    studentKey: cleanKey,
    schoolTrack: params.schoolTrack,
    grade: params.grade,
  });
  if (!serverRes.ok) return serverRes;

  const nowIso = new Date().toISOString();
  const localMap = readLocalStudents();
  if (localMap[cleanKey]) {
    localMap[cleanKey] = {
      ...localMap[cleanKey],
      school_track: params.schoolTrack,
      grade: params.grade,
      updated_at: nowIso,
    };
    writeLocalStudents(localMap);
  }

  const active = readActiveStudent();
  if (active && active.student_key === cleanKey) {
    saveActiveStudent({
      ...active,
      school_track: params.schoolTrack,
      grade: params.grade,
    });
  }

  return serverRes;
}

export async function deleteQuizAttemptRecord(params: {
  attemptId: string;
  studentKey: string;
  pin: string;
}): Promise<TeacherMutationResult> {
  const cleanKey = toStudentKey(params.studentKey);
  const serverRes = await callTeacherDataApi({
    action: "delete_attempt",
    pin: params.pin,
    attemptId: params.attemptId,
    studentKey: cleanKey,
  });
  if (!serverRes.ok) return serverRes;

  const nextAttempts = readLocalAttempts().filter((a) => a.id !== params.attemptId);
  writeLocalAttempts(nextAttempts);

  if (cleanKey) {
    const localMap = readLocalStudents();
    if (localMap[cleanKey]) {
      const remainingStars = nextAttempts
        .filter((a) => a.student_key === cleanKey)
        .reduce((sum, a) => sum + a.stars_earned, 0);
      localMap[cleanKey] = {
        ...localMap[cleanKey],
        total_stars: remainingStars,
        updated_at: new Date().toISOString(),
      };
      writeLocalStudents(localMap);
    }
  }

  return serverRes;
}

export async function deleteStudentRecords(params: {
  studentKey: string;
  pin: string;
}): Promise<TeacherMutationResult> {
  const cleanKey = toStudentKey(params.studentKey);
  if (!cleanKey) {
    return { ok: false, supabaseSynced: false, error: "Siswa tidak valid." };
  }

  const serverRes = await callTeacherDataApi({
    action: "delete_student",
    pin: params.pin,
    studentKey: cleanKey,
  });
  if (!serverRes.ok) return serverRes;

  const localMap = readLocalStudents();
  delete localMap[cleanKey];
  writeLocalStudents(localMap);

  const nextAttempts = readLocalAttempts().filter((a) => a.student_key !== cleanKey);
  writeLocalAttempts(nextAttempts);

  const badgesMap = readLocalBadges();
  delete badgesMap[cleanKey];
  writeLocalBadges(badgesMap);

  const active = readActiveStudent();
  if (active && active.student_key === cleanKey) {
    clearActiveStudent();
  }

  return serverRes;
}

export async function resetAllReportData(pin: string): Promise<TeacherMutationResult> {
  const serverRes = await callTeacherDataApi({
    action: "reset_all",
    pin,
  });
  if (!serverRes.ok) return serverRes;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(LOCAL_STUDENTS_KEY);
      window.localStorage.removeItem(LOCAL_ATTEMPTS_KEY);
      window.localStorage.removeItem(LOCAL_BADGES_KEY);
      window.localStorage.removeItem(ACTIVE_STUDENT_KEY);
    } catch {
      // Abaikan
    }
  }

  return serverRes;
}

// ============================================================================
// UPSERT PROFIL SISWA (Tanpa Login Email)
// ============================================================================
export async function upsertStudentProfile(params: {
  displayName: string;
  schoolTrack: SchoolTrack;
  grade: GradeLevel;
}): Promise<StudentProfile> {
  const display_name = normalizeDisplayName(params.displayName);
  const student_key = toStudentKey(display_name);
  const nowIso = new Date().toISOString();

  const localMap = readLocalStudents();
  const existing = localMap[student_key];

  const profile: StudentProfile = {
    student_key,
    display_name,
    school_track: params.schoolTrack,
    grade: params.grade,
    total_stars: existing?.total_stars ?? 0,
    spent_stars: Math.max(0, Number(existing?.spent_stars ?? 0)),
    avatar_id: isValidAvatarId(existing?.avatar_id)
      ? existing.avatar_id
      : DEFAULT_AVATAR_ID,
    theme_id: isValidThemeId(existing?.theme_id)
      ? existing.theme_id
      : DEFAULT_THEME_ID,
    unlocked_items: normalizeUnlockedItems(existing?.unlocked_items),
    current_streak: existing?.current_streak ?? 0,
    longest_streak: existing?.longest_streak ?? 0,
    last_active_date: existing?.last_active_date ?? null,
    updated_at: nowIso,
  };

  localMap[student_key] = profile;
  writeLocalStudents(localMap);
  saveActiveStudent({
    student_key,
    display_name,
    school_track: params.schoolTrack,
    grade: params.grade,
  });

  // Sinkronkan ke Supabase hanya bila Mode Penyimpanan Guru diatur ke "supabase"
  if (isCloudSyncEnabled()) {
    try {
      if (typeof window !== "undefined") {
        const res = await fetch("/api/student/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "upsert_profile", profile }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            syncedToSupabase?: boolean;
            profile?: StudentProfile;
          };
          if (data.profile) {
            const merged = mapRemoteStudentRow(
              data.profile as unknown as Record<string, unknown>,
              profile
            );
            localMap[student_key] = merged;
            writeLocalStudents(localMap);
            return merged;
          }
        }
      }
    } catch {
      // Fallback lokal aman
    }
  }

  return profile;
}

/**
 * Menukar bintang atau memakai avatar / tema di Toko Bintang.
 * PENTING: Menambah spent_stars saja, TIDAK mengurangi total_stars agar rekap Rapor Digital & Guru tetap utuh.
 */
export async function purchaseOrEquipStarShopItem(params: {
  displayName: string;
  schoolTrack: SchoolTrack;
  grade: GradeLevel;
  itemType: "avatar" | "theme";
  itemId: AvatarId | ThemeId;
  cost: number;
}): Promise<
  | { ok: true; profile: StudentProfile; purchasedNow: boolean; syncedToSupabase: boolean }
  | { ok: false; error: string }
> {
  const display_name = normalizeDisplayName(params.displayName);
  const student_key = toStudentKey(display_name);
  if (student_key.length < 2) {
    return {
      ok: false,
      error: "Isi Nama Lengkap Siswa terlebih dahulu untuk membuka Toko Bintang.",
    };
  }

  const localMap = readLocalStudents();
  const existing = localMap[student_key];
  const nowIso = new Date().toISOString();

  const current: StudentProfile = existing ?? {
    student_key,
    display_name,
    school_track: params.schoolTrack,
    grade: params.grade,
    total_stars: 0,
    spent_stars: 0,
    avatar_id: DEFAULT_AVATAR_ID,
    theme_id: DEFAULT_THEME_ID,
    unlocked_items: normalizeUnlockedItems(),
    current_streak: 0,
    longest_streak: 0,
    last_active_date: null,
    updated_at: nowIso,
  };

  const itemKey = `${params.itemType}:${params.itemId}`;
  const unlockedSet = new Set(normalizeUnlockedItems(current.unlocked_items));
  const alreadyOwned = unlockedSet.has(itemKey) || params.cost <= 0;

  let nextSpent = Math.max(0, Number(current.spent_stars ?? 0));
  let purchasedNow = false;

  if (!alreadyOwned) {
    const balance = getStarBalance(current);
    if (balance < params.cost) {
      return {
        ok: false,
        error: `Saldo bintang belum cukup. Butuh ${params.cost - balance} bintang lagi!`,
      };
    }
    nextSpent += params.cost;
    unlockedSet.add(itemKey);
    purchasedNow = true;
  }

  const nextProfile: StudentProfile = {
    ...current,
    display_name: current.display_name || display_name,
    spent_stars: nextSpent,
    avatar_id:
      params.itemType === "avatar"
        ? (params.itemId as AvatarId)
        : isValidAvatarId(current.avatar_id)
          ? current.avatar_id
          : DEFAULT_AVATAR_ID,
    theme_id:
      params.itemType === "theme"
        ? (params.itemId as ThemeId)
        : isValidThemeId(current.theme_id)
          ? current.theme_id
          : DEFAULT_THEME_ID,
    unlocked_items: Array.from(unlockedSet),
    updated_at: nowIso,
  };

  localMap[student_key] = nextProfile;
  writeLocalStudents(localMap);

  let syncedToSupabase = false;
  if (isCloudSyncEnabled()) {
    try {
      if (typeof window !== "undefined") {
        const res = await fetch("/api/student/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "upsert_profile", profile: nextProfile }),
        });
        if (res.ok) {
          const data = (await res.json()) as { syncedToSupabase?: boolean };
          syncedToSupabase = Boolean(data.syncedToSupabase);
        }
      }
    } catch {
      // Tetap sukses 100% di localStorage
    }
  }

  return {
    ok: true,
    profile: nextProfile,
    purchasedNow,
    syncedToSupabase,
  };
}

// ============================================================================
// SIMPAN HASIL KUIS + HITUNG GAMIFIKASI (Bintang, Streak, Lencana)
// ============================================================================
function slugifySubject(subject: string): string {
  return subject
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

export async function recordQuizAttempt(params: {
  displayName: string;
  schoolTrack: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  sessionNumber: number;
  report: EvaluationReportOutput;
  questions: GeneratedQuestion[];
}): Promise<{
  profile: StudentProfile;
  attempt: QuizAttemptRecord;
  newlyEarnedBadges: StudentBadgeRecord[];
  allBadges: StudentBadgeRecord[];
}> {
  const display_name = normalizeDisplayName(params.displayName) || "Siswa Cerdas";
  const student_key = toStudentKey(display_name);
  const nowIso = new Date().toISOString();
  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();

  const localStudents = readLocalStudents();
  const prev = localStudents[student_key];

  // Hitung Streak Harian berdasarkan kalender lokal
  let nextStreak = 1;
  if (prev?.last_active_date === today) {
    nextStreak = Math.max(prev.current_streak, 1);
  } else if (prev?.last_active_date === yesterday) {
    nextStreak = (prev.current_streak || 0) + 1;
  }
  const longestStreak = Math.max(prev?.longest_streak ?? 0, nextStreak);
  const starsEarned: 1 | 2 | 3 = params.report.starRating;

  const updatedProfile: StudentProfile = {
    student_key,
    display_name,
    school_track: params.schoolTrack,
    grade: params.grade,
    total_stars: (prev?.total_stars ?? 0) + starsEarned,
    spent_stars: Math.max(0, Number(prev?.spent_stars ?? 0)),
    avatar_id: isValidAvatarId(prev?.avatar_id) ? prev.avatar_id : DEFAULT_AVATAR_ID,
    theme_id: isValidThemeId(prev?.theme_id) ? prev.theme_id : DEFAULT_THEME_ID,
    unlocked_items: normalizeUnlockedItems(prev?.unlocked_items),
    current_streak: nextStreak,
    longest_streak: longestStreak,
    last_active_date: today,
    updated_at: nowIso,
  };

  const questionMap = new Map(params.questions.map((q) => [q.id, q]));
  const weakTopics = params.report.competencyAnalysis
    .filter((c) => c.masteryLevel !== "mahir")
    .map((c) => c.competencyName);

  const wrongQuestions: WrongQuestionSnapshot[] = params.report.questionReviews
    .filter((rev) => rev.status !== "correct")
    .map((rev) => {
      const q = questionMap.get(rev.questionId);
      return {
        prompt: q?.prompt ?? `Soal ${rev.questionId}`,
        competencyName: q?.competencyName ?? params.subject,
        studentAnswer: rev.studentAnswerDisplay,
        correctAnswer: rev.correctAnswerDisplay,
        subject: params.subject,
      };
    });

  const attempt: QuizAttemptRecord = {
    id: createId(),
    student_key,
    display_name,
    school_track: params.schoolTrack,
    grade: params.grade,
    subject: params.subject,
    session_number: params.sessionNumber,
    score: params.report.score,
    stars_earned: starsEarned,
    correct_count: params.report.correctCount,
    total_questions: params.report.totalQuestions,
    weak_topics: weakTopics,
    wrong_questions: wrongQuestions,
    created_at: nowIso,
  };

  // Simpan profil & attempt ke localStorage
  localStudents[student_key] = updatedProfile;
  writeLocalStudents(localStudents);

  const allLocalAttempts = readLocalAttempts();
  const nextAttempts = [attempt, ...allLocalAttempts];
  writeLocalAttempts(nextAttempts);

  // Evaluasi Lencana (Badge) baru berdasarkan progres siswa ini
  const studentAttempts = nextAttempts.filter((a) => a.student_key === student_key);
  const distinctSubjects = new Set(studentAttempts.map((a) => a.subject));
  const localBadgesMap = readLocalBadges();
  const existingBadges = localBadgesMap[student_key] ?? [];
  const ownedCodes = new Set(existingBadges.map((b) => b.badge_code));

  const candidates: StudentBadgeRecord[] = [
    {
      badge_code: "first_step",
      badge_title: "Langkah Pertama",
      badge_description: "Menyelesaikan sesi latihan ulangan pertamamu!",
      subject: null,
      earned_at: nowIso,
    },
  ];

  if (params.report.score === 100) {
    candidates.push({
      badge_code: "perfect_score",
      badge_title: "Nilai Sempurna 100!",
      badge_description: `Meraih skor 100 sempurna pada latihan ${params.subject}.`,
      subject: params.subject,
      earned_at: nowIso,
    });
  }

  if (params.report.score >= 85) {
    candidates.push({
      badge_code: `master_${slugifySubject(params.subject)}`,
      badge_title: `Jagoan ${params.subject}`,
      badge_description: `Meraih nilai minimal 85 pada mata pelajaran ${params.subject}.`,
      subject: params.subject,
      earned_at: nowIso,
    });
  }

  if (updatedProfile.total_stars >= 10) {
    candidates.push({
      badge_code: "stars_10",
      badge_title: "Kolektor 10 Bintang",
      badge_description: "Mengumpulkan 10 bintang atau lebih dari latihan rutin.",
      subject: null,
      earned_at: nowIso,
    });
  }

  if (updatedProfile.total_stars >= 25) {
    candidates.push({
      badge_code: "stars_25",
      badge_title: "Bintang Bersinar 25+",
      badge_description: "Mengumpulkan 25 bintang atau lebih. Hebat sekali!",
      subject: null,
      earned_at: nowIso,
    });
  }

  if (updatedProfile.current_streak >= 3) {
    candidates.push({
      badge_code: "streak_3",
      badge_title: "Rajin 3 Hari Berturut",
      badge_description: "Berlatih 3 hari berturut-turut tanpa putus!",
      subject: null,
      earned_at: nowIso,
    });
  }

  if (updatedProfile.current_streak >= 7) {
    candidates.push({
      badge_code: "streak_7",
      badge_title: "Juara Konsisten 7 Hari",
      badge_description: "Berlatih 7 hari berturut-turut dengan penuh semangat!",
      subject: null,
      earned_at: nowIso,
    });
  }

  if (distinctSubjects.size >= 3) {
    candidates.push({
      badge_code: "explorer_3_subjects",
      badge_title: "Penjelajah 3 Mapel",
      badge_description: "Sudah mencoba latihan pada minimal 3 mata pelajaran berbeda.",
      subject: null,
      earned_at: nowIso,
    });
  }

  const newlyEarnedBadges = candidates.filter((c) => !ownedCodes.has(c.badge_code));
  const mergedBadges = [...newlyEarnedBadges, ...existingBadges];
  localBadgesMap[student_key] = mergedBadges;
  writeLocalBadges(localBadgesMap);

  // Sinkronkan ke Supabase hanya bila Mode Penyimpanan Guru diatur ke "supabase"
  if (isCloudSyncEnabled()) {
    try {
      if (typeof window !== "undefined") {
        await fetch("/api/student/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "record_attempt",
            profile: updatedProfile,
            attempt,
            newlyEarnedBadges,
          }),
        });
      }
    } catch {
      // Tetap sukses 100% secara lokal bila offline / Supabase belum dikonfigurasi
    }
  }

  return {
    profile: updatedProfile,
    attempt,
    newlyEarnedBadges,
    allBadges: mergedBadges,
  };
}

// ============================================================================
// FETCH DATA UNTUK RAPOR DIGITAL & DASHBOARD GURU (Local atau Local + Supabase)
// ============================================================================
export async function fetchAllStudents(forceMode?: StorageMode): Promise<StudentProfile[]> {
  const mode = forceMode ?? readStorageMode();
  const merged = new Map<string, StudentProfile>();
  for (const s of Object.values(readLocalStudents())) {
    merged.set(s.student_key, s);
  }

  if (mode === "supabase") {
    try {
      if (typeof window !== "undefined") {
        const res = await fetch("/api/student/sync?resource=students", {
          cache: "no-store",
        });
        if (res.ok) {
          const payload = (await res.json()) as { students?: StudentProfile[] };
          if (Array.isArray(payload.students)) {
            for (const row of payload.students) {
              const key = String(row.student_key);
              const local = merged.get(key);
              const remote = mapRemoteStudentRow(
                row as unknown as Record<string, unknown>,
                local
              );
              if (!local || remote.updated_at >= local.updated_at) {
                merged.set(key, remote);
              }
            }
          }
        }
      }
    } catch {
      // Fallback lokal
    }
  }

  return Array.from(merged.values()).sort((a, b) =>
    a.display_name.localeCompare(b.display_name, "id")
  );
}

export async function fetchAllAttempts(forceMode?: StorageMode): Promise<QuizAttemptRecord[]> {
  const mode = forceMode ?? readStorageMode();
  const merged = new Map<string, QuizAttemptRecord>();
  for (const a of readLocalAttempts()) {
    merged.set(a.id, a);
  }

  if (mode === "supabase") {
    try {
      if (typeof window !== "undefined") {
        const res = await fetch("/api/student/sync?resource=attempts", {
          cache: "no-store",
        });
        if (res.ok) {
          const payload = (await res.json()) as { attempts?: QuizAttemptRecord[] };
          if (Array.isArray(payload.attempts)) {
            for (const row of payload.attempts) {
              merged.set(String(row.id), row);
            }
          }
        }
      }
    } catch {
      // Fallback lokal
    }
  }

  return Array.from(merged.values()).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function fetchBadgesForStudent(
  studentKey: string,
  forceMode?: StorageMode
): Promise<StudentBadgeRecord[]> {
  const mode = forceMode ?? readStorageMode();
  const cleanKey = toStudentKey(studentKey);
  const merged = new Map<string, StudentBadgeRecord>();

  for (const b of getLocalStudentBadges(cleanKey)) {
    merged.set(b.badge_code, b);
  }

  if (mode === "supabase") {
    try {
      if (typeof window !== "undefined") {
        const res = await fetch(
          `/api/student/sync?resource=badges&key=${encodeURIComponent(cleanKey)}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const payload = (await res.json()) as { badges?: StudentBadgeRecord[] };
          if (Array.isArray(payload.badges)) {
            for (const row of payload.badges) {
              merged.set(String(row.badge_code), row);
            }
          }
        }
      }
    } catch {
      // Fallback lokal
    }
  }

  return Array.from(merged.values()).sort(
    (a, b) => new Date(b.earned_at).getTime() - new Date(a.earned_at).getTime()
  );
}

export async function buildDigitalReport(
  studentKey: string,
  fallbackProfile?: { displayName: string; schoolTrack: SchoolTrack; grade: GradeLevel }
): Promise<DigitalReportSummary | null> {
  const cleanKey = toStudentKey(studentKey);
  if (!cleanKey) return null;

  const [students, allAttempts, badges] = await Promise.all([
    fetchAllStudents(),
    fetchAllAttempts(),
    fetchBadgesForStudent(cleanKey),
  ]);

  const studentAttempts = allAttempts.filter((a) => a.student_key === cleanKey);
  let student = students.find((s) => s.student_key === cleanKey) ?? null;

  if (!student && fallbackProfile) {
    student = {
      student_key: cleanKey,
      display_name: normalizeDisplayName(fallbackProfile.displayName),
      school_track: fallbackProfile.schoolTrack,
      grade: fallbackProfile.grade,
      total_stars: studentAttempts.reduce((sum, a) => sum + a.stars_earned, 0),
      current_streak: 0,
      longest_streak: 0,
      last_active_date: null,
      updated_at: new Date().toISOString(),
    };
  }

  if (!student) return null;

  const totalAttempts = studentAttempts.length;
  const overallAverage =
    totalAttempts > 0
      ? Math.round(
          studentAttempts.reduce((sum, a) => sum + a.score, 0) / totalAttempts
        )
      : 0;

  // Agregasi rata-rata per mata pelajaran
  const subjectMap = new Map<
    SubjectName,
    { attempts: number; scoreSum: number; bestScore: number; starsEarned: number }
  >();
  for (const a of studentAttempts) {
    const cur = subjectMap.get(a.subject) ?? {
      attempts: 0,
      scoreSum: 0,
      bestScore: 0,
      starsEarned: 0,
    };
    cur.attempts += 1;
    cur.scoreSum += a.score;
    cur.bestScore = Math.max(cur.bestScore, a.score);
    cur.starsEarned += a.stars_earned;
    subjectMap.set(a.subject, cur);
  }

  const subjectStats: SubjectReportStat[] = Array.from(subjectMap.entries())
    .map(([subject, stat]) => ({
      subject,
      attempts: stat.attempts,
      averageScore: Math.round(stat.scoreSum / stat.attempts),
      bestScore: stat.bestScore,
      starsEarned: stat.starsEarned,
    }))
    .sort((a, b) => b.averageScore - a.averageScore);

  // Agregasi topik/materi yang sering salah
  const weakMap = new Map<string, WeakTopicSummary>();
  const recentWrongQuestions: WrongQuestionSnapshot[] = [];

  for (const a of studentAttempts) {
    for (const topic of a.weak_topics) {
      const k = `${a.subject}::${topic.toLowerCase()}`;
      const existing = weakMap.get(k) ?? { topic, subject: a.subject, missCount: 0 };
      existing.missCount += 1;
      weakMap.set(k, existing);
    }
    for (const wq of a.wrong_questions) {
      if (recentWrongQuestions.length < 10) {
        recentWrongQuestions.push({
          ...wq,
          subject: wq.subject || a.subject,
        });
      }
    }
  }

  const frequentWeakTopics = Array.from(weakMap.values())
    .sort((a, b) => b.missCount - a.missCount)
    .slice(0, 8);

  return {
    student,
    badges,
    attempts: studentAttempts,
    totalAttempts,
    overallAverage,
    subjectStats,
    frequentWeakTopics,
    recentWrongQuestions,
  };
}

// ============================================================================
// EKSPOR CSV DAFTAR NILAI SISWA (Pure JS + UTF-8 BOM untuk Excel/Sheets)
// ============================================================================
function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildAttemptsCsv(attempts: QuizAttemptRecord[]): string {
  const headers = [
    "Tanggal",
    "Nama Siswa",
    "Kode Siswa",
    "Kurikulum",
    "Kelas",
    "Mata Pelajaran",
    "Sesi",
    "Skor",
    "Bintang",
    "Benar",
    "Total Soal",
    "Materi Perlu Dilatih",
  ];

  const rows = attempts.map((a) => {
    const tanggal = new Date(a.created_at).toLocaleString("id-ID");
    return [
      tanggal,
      a.display_name,
      a.student_key,
      a.school_track === "MI" ? "MI" : "SD Umum",
      `Kelas ${a.grade}`,
      a.subject,
      a.session_number,
      a.score,
      a.stars_earned,
      a.correct_count,
      a.total_questions,
      a.weak_topics.join("; "),
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  return `\uFEFF${headers.map(escapeCsvCell).join(",")}\r\n${rows.join("\r\n")}`;
}
