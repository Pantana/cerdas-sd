import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseServerClient } from "@/lib/supabase";
import {
  DEFAULT_AVATAR_ID,
  DEFAULT_THEME_ID,
  isValidAvatarId,
  isValidThemeId,
  normalizeUnlockedItems,
} from "@/lib/gamification-catalog";
import type { GradeLevel, SchoolTrack, SubjectName } from "@/types/agents";
import type {
  QuizAttemptRecord,
  StudentBadgeRecord,
  StudentProfile,
  WrongQuestionSnapshot,
} from "@/types/student";

function mapRowToProfile(row: Record<string, unknown>): StudentProfile {
  return {
    student_key: String(row.student_key),
    display_name: String(row.display_name),
    school_track: row.school_track === "MI" ? "MI" : "SD",
    grade: (Number(row.grade) >= 1 && Number(row.grade) <= 6
      ? Number(row.grade)
      : 4) as GradeLevel,
    total_stars: Number(row.total_stars ?? 0),
    spent_stars:
      typeof row.spent_stars === "number" ? Math.max(0, row.spent_stars) : 0,
    avatar_id: isValidAvatarId(row.avatar_id) ? row.avatar_id : DEFAULT_AVATAR_ID,
    theme_id: isValidThemeId(row.theme_id) ? row.theme_id : DEFAULT_THEME_ID,
    unlocked_items: normalizeUnlockedItems(row.unlocked_items),
    current_streak: Number(row.current_streak ?? 0),
    longest_streak: Number(row.longest_streak ?? 0),
    last_active_date: row.last_active_date ? String(row.last_active_date) : null,
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

function mapRowToAttempt(row: Record<string, unknown>): QuizAttemptRecord {
  return {
    id: String(row.id),
    student_key: String(row.student_key),
    display_name: String(row.display_name),
    school_track: row.school_track === "MI" ? "MI" : "SD",
    grade: (Number(row.grade) >= 1 && Number(row.grade) <= 6
      ? Number(row.grade)
      : 4) as GradeLevel,
    subject: String(row.subject) as SubjectName,
    session_number: Number(row.session_number ?? 1),
    score: Number(row.score ?? 0),
    stars_earned: Math.min(Math.max(Number(row.stars_earned ?? 1), 1), 3) as 1 | 2 | 3,
    correct_count: Number(row.correct_count ?? 0),
    total_questions: Number(row.total_questions ?? 0),
    weak_topics: Array.isArray(row.weak_topics) ? row.weak_topics.map(String) : [],
    wrong_questions: Array.isArray(row.wrong_questions)
      ? (row.wrong_questions as WrongQuestionSnapshot[])
      : [],
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

async function upsertStudentRowServerSafe(
  supabase: SupabaseClient,
  profile: StudentProfile
): Promise<{ syncedFull: boolean; syncedBase: boolean; error?: string }> {
  const fullPayload = {
    student_key: profile.student_key,
    display_name: profile.display_name,
    school_track: profile.school_track,
    grade: profile.grade,
    total_stars: Number(profile.total_stars ?? 0),
    spent_stars: Math.max(0, Number(profile.spent_stars ?? 0)),
    avatar_id: isValidAvatarId(profile.avatar_id) ? profile.avatar_id : DEFAULT_AVATAR_ID,
    theme_id: isValidThemeId(profile.theme_id) ? profile.theme_id : DEFAULT_THEME_ID,
    unlocked_items: normalizeUnlockedItems(profile.unlocked_items),
    current_streak: Number(profile.current_streak ?? 0),
    longest_streak: Number(profile.longest_streak ?? 0),
    last_active_date: profile.last_active_date ?? null,
    updated_at: profile.updated_at || new Date().toISOString(),
  };

  const first = await supabase
    .from("students")
    .upsert(fullPayload, { onConflict: "student_key" });

  if (!first.error) {
    return { syncedFull: true, syncedBase: true };
  }

  // Fallback otomatis jika kolom migrasi Toko Bintang belum dijalankan di Supabase
  const basePayload = {
    student_key: profile.student_key,
    display_name: profile.display_name,
    school_track: profile.school_track,
    grade: profile.grade,
    total_stars: Number(profile.total_stars ?? 0),
    current_streak: Number(profile.current_streak ?? 0),
    longest_streak: Number(profile.longest_streak ?? 0),
    last_active_date: profile.last_active_date ?? null,
    updated_at: profile.updated_at || new Date().toISOString(),
  };

  const fallback = await supabase
    .from("students")
    .upsert(basePayload, { onConflict: "student_key" });

  if (!fallback.error) {
    return { syncedFull: false, syncedBase: true };
  }

  return {
    syncedFull: false,
    syncedBase: false,
    error: fallback.error.message || first.error.message,
  };
}

/**
 * GET /api/student/sync
 * - ?resource=status -> cek apakah Supabase server aktif
 * - ?resource=student&key=... -> cari 1 profil siswa berdasarkan student_key
 * - ?resource=students -> ambil seluruh profil siswa
 * - ?resource=attempts -> ambil riwayat pengerjaan terbaru (maks 500)
 * - ?resource=badges&key=... -> ambil lencana milik 1 siswa
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const resource = searchParams.get("resource") || "status";
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    return NextResponse.json({
      supabaseConfigured: false,
      student: null,
      students: [],
      attempts: [],
      badges: [],
    });
  }

  if (resource === "status") {
    return NextResponse.json({ supabaseConfigured: true });
  }

  if (resource === "student") {
    const key = (searchParams.get("key") || "").trim().toLowerCase();
    if (!key) {
      return NextResponse.json({ supabaseConfigured: true, student: null });
    }
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("student_key", key)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({
        supabaseConfigured: true,
        student: null,
        error: error?.message,
      });
    }
    return NextResponse.json({
      supabaseConfigured: true,
      student: mapRowToProfile(data as Record<string, unknown>),
    });
  }

  if (resource === "students") {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .order("updated_at", { ascending: false });

    return NextResponse.json({
      supabaseConfigured: true,
      students:
        !error && Array.isArray(data)
          ? data.map((row) => mapRowToProfile(row as Record<string, unknown>))
          : [],
      error: error?.message,
    });
  }

  if (resource === "attempts") {
    const { data, error } = await supabase
      .from("quiz_attempts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);

    return NextResponse.json({
      supabaseConfigured: true,
      attempts:
        !error && Array.isArray(data)
          ? data.map((row) => mapRowToAttempt(row as Record<string, unknown>))
          : [],
      error: error?.message,
    });
  }

  if (resource === "badges") {
    const key = (searchParams.get("key") || "").trim().toLowerCase();
    if (!key) {
      return NextResponse.json({ supabaseConfigured: true, badges: [] });
    }
    const { data, error } = await supabase
      .from("student_badges")
      .select("badge_code, badge_title, badge_description, subject, earned_at")
      .eq("student_key", key)
      .order("earned_at", { ascending: false });

    const badges: StudentBadgeRecord[] =
      !error && Array.isArray(data)
        ? data.map((row) => ({
            badge_code: String(row.badge_code),
            badge_title: String(row.badge_title),
            badge_description: String(row.badge_description ?? ""),
            subject: row.subject ? String(row.subject) : null,
            earned_at: String(row.earned_at ?? new Date().toISOString()),
          }))
        : [];

    return NextResponse.json({
      supabaseConfigured: true,
      badges,
      error: error?.message,
    });
  }

  return NextResponse.json({ supabaseConfigured: true });
}

type SyncPostBody =
  | { action: "upsert_profile"; profile: StudentProfile }
  | {
      action: "record_attempt";
      profile: StudentProfile;
      attempt: QuizAttemptRecord;
      newlyEarnedBadges?: StudentBadgeRecord[];
    }
  | {
      action: "sync_batch";
      students: StudentProfile[];
      attempts: QuizAttemptRecord[];
      badgesByStudent: Record<string, StudentBadgeRecord[]>;
    };

/**
 * POST /api/student/sync
 * Menyimpan profil siswa, hasil kuis, dan lencana lewat sisi server Next.js
 * sehingga tetap tersinkron ke Supabase walaupun env hanya memakai SUPABASE_URL
 * (tanpa NEXT_PUBLIC_) atau jaringan browser memblokir koneksi langsung ke Supabase.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<SyncPostBody>;
    const supabase = getSupabaseServerClient();

    if (!supabase) {
      return NextResponse.json({
        ok: true,
        supabaseConfigured: false,
        syncedToSupabase: false,
      });
    }

    if (body.action === "upsert_profile" && body.profile) {
      const incoming = body.profile;
      const { data: remoteRow } = await supabase
        .from("students")
        .select("*")
        .eq("student_key", incoming.student_key)
        .maybeSingle();

      let merged = incoming;
      if (remoteRow) {
        const remote = mapRowToProfile(remoteRow as Record<string, unknown>);
        merged = {
          ...incoming,
          total_stars: Math.max(incoming.total_stars, remote.total_stars),
          spent_stars: Math.max(
            Number(incoming.spent_stars ?? 0),
            Number(remote.spent_stars ?? 0)
          ),
          avatar_id: incoming.avatar_id || remote.avatar_id,
          theme_id: incoming.theme_id || remote.theme_id,
          unlocked_items: normalizeUnlockedItems([
            ...(incoming.unlocked_items ?? []),
            ...(remote.unlocked_items ?? []),
          ]),
          current_streak: Math.max(incoming.current_streak, remote.current_streak),
          longest_streak: Math.max(incoming.longest_streak, remote.longest_streak),
          last_active_date: incoming.last_active_date || remote.last_active_date,
          updated_at: new Date().toISOString(),
        };
      }

      const res = await upsertStudentRowServerSafe(supabase, merged);
      if (!res.syncedBase) {
        console.error("[API /api/student/sync] upsert_profile error:", res.error);
      }

      return NextResponse.json({
        ok: true,
        supabaseConfigured: true,
        syncedToSupabase: res.syncedBase,
        syncedFull: res.syncedFull,
        profile: merged,
        error: res.error,
      });
    }

    if (body.action === "record_attempt" && body.profile && body.attempt) {
      const incomingProfile = body.profile;
      const attempt = body.attempt;
      const newlyEarnedBadges = Array.isArray(body.newlyEarnedBadges)
        ? body.newlyEarnedBadges
        : [];

      // Pastikan baris students tersimpan LEBIH DULU agar foreign key quiz_attempts.student_key valid!
      const studentRes = await upsertStudentRowServerSafe(supabase, incomingProfile);
      if (!studentRes.syncedBase) {
        console.error("[API /api/student/sync] record_attempt student error:", studentRes.error);
        return NextResponse.json({
          ok: true,
          supabaseConfigured: true,
          syncedToSupabase: false,
          error: studentRes.error,
        });
      }

      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          String(attempt.id ?? "")
        );

      const attemptRow: Record<string, unknown> = {
        student_key: attempt.student_key,
        display_name: attempt.display_name,
        school_track: attempt.school_track,
        grade: attempt.grade,
        subject: attempt.subject,
        session_number: attempt.session_number,
        score: attempt.score,
        stars_earned: attempt.stars_earned,
        correct_count: attempt.correct_count,
        total_questions: attempt.total_questions,
        weak_topics: attempt.weak_topics,
        wrong_questions: attempt.wrong_questions,
        created_at: attempt.created_at,
      };
      if (isUuid) {
        attemptRow.id = attempt.id;
      }

      const attemptRes = await supabase.from("quiz_attempts").insert(attemptRow);
      const attemptDuplicate = attemptRes.error?.code === "23505";

      if (attemptRes.error && !attemptDuplicate) {
        console.error("[API /api/student/sync] record_attempt insert error:", attemptRes.error);
      }

      let badgeError: string | undefined;
      if (newlyEarnedBadges.length > 0) {
        const badgeRows = newlyEarnedBadges.map((b) => ({
          student_key: incomingProfile.student_key,
          badge_code: b.badge_code,
          badge_title: b.badge_title,
          badge_description: b.badge_description,
          subject: b.subject ?? null,
          earned_at: b.earned_at,
        }));

        let badgeRes = await supabase
          .from("student_badges")
          .upsert(badgeRows, { onConflict: "student_key,badge_code", ignoreDuplicates: true });

        if (badgeRes.error) {
          // Fallback insert murni bila role anon hanya punya izin INSERT tanpa UPDATE
          badgeRes = await supabase.from("student_badges").insert(badgeRows);
        }

        if (badgeRes.error && badgeRes.error.code !== "23505") {
          badgeError = badgeRes.error.message;
          console.error("[API /api/student/sync] record_attempt badge error:", badgeRes.error);
        }
      }

      const attemptOk = !attemptRes.error || attemptDuplicate;
      return NextResponse.json({
        ok: true,
        supabaseConfigured: true,
        syncedToSupabase: studentRes.syncedBase && attemptOk,
        error: (!attemptOk ? attemptRes.error?.message : undefined) || badgeError,
      });
    }

    if (body.action === "sync_batch") {
      const localStudents = Array.isArray(body.students) ? body.students : [];
      const localAttempts = Array.isArray(body.attempts) ? body.attempts : [];
      const badgesByStudent =
        body.badgesByStudent && typeof body.badgesByStudent === "object"
          ? body.badgesByStudent
          : {};

      const errors: string[] = [];
      let syncedStudents = 0;
      let syncedAttempts = 0;
      let syncedBadges = 0;

      // 1. Pastikan seluruh profil siswa dari attempts & localStudents tersimpan lebih dulu (untuk foreign key)
      const studentMap = new Map<string, StudentProfile>();
      for (const s of localStudents) {
        if (s?.student_key) {
          studentMap.set(s.student_key, s);
        }
      }
      for (const a of localAttempts) {
        if (a?.student_key && !studentMap.has(a.student_key)) {
          studentMap.set(a.student_key, {
            student_key: a.student_key,
            display_name: a.display_name || a.student_key,
            school_track: a.school_track === "MI" ? "MI" : "SD",
            grade: a.grade || 4,
            total_stars: a.stars_earned || 1,
            spent_stars: 0,
            avatar_id: DEFAULT_AVATAR_ID,
            theme_id: DEFAULT_THEME_ID,
            unlocked_items: normalizeUnlockedItems(),
            current_streak: 1,
            longest_streak: 1,
            last_active_date: (a.created_at || new Date().toISOString()).slice(0, 10),
            updated_at: a.created_at || new Date().toISOString(),
          });
        }
      }

      for (const profile of studentMap.values()) {
        const res = await upsertStudentRowServerSafe(supabase, profile);
        if (res.syncedBase) {
          syncedStudents += 1;
        } else if (res.error) {
          errors.push(`student(${profile.student_key}): ${res.error}`);
        }
      }

      // 2. Sinkronkan seluruh riwayat pengerjaan (lewati duplikat dengan aman)
      const uuidPattern =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

      for (const attempt of localAttempts) {
        if (!attempt?.student_key) continue;
        const isUuid = uuidPattern.test(String(attempt.id ?? ""));
        const row: Record<string, unknown> = {
          student_key: attempt.student_key,
          display_name: attempt.display_name,
          school_track: attempt.school_track === "MI" ? "MI" : "SD",
          grade: attempt.grade,
          subject: attempt.subject,
          session_number: attempt.session_number ?? 1,
          score: attempt.score,
          stars_earned: Math.min(Math.max(Number(attempt.stars_earned ?? 1), 1), 3),
          correct_count: attempt.correct_count ?? 0,
          total_questions: attempt.total_questions ?? 0,
          weak_topics: Array.isArray(attempt.weak_topics) ? attempt.weak_topics : [],
          wrong_questions: Array.isArray(attempt.wrong_questions)
            ? attempt.wrong_questions
            : [],
          created_at: attempt.created_at || new Date().toISOString(),
        };
        if (isUuid) {
          row.id = attempt.id;
        }

        const res = await supabase.from("quiz_attempts").insert(row);
        if (!res.error || res.error.code === "23505") {
          syncedAttempts += 1;
        } else {
          errors.push(`attempt(${attempt.id}): ${res.error.message}`);
        }
      }

      // 3. Sinkronkan seluruh lencana siswa
      for (const [studentKey, list] of Object.entries(badgesByStudent)) {
        if (!studentKey || !Array.isArray(list) || list.length === 0) continue;
        const badgeRows = list.map((b) => ({
          student_key: studentKey,
          badge_code: b.badge_code,
          badge_title: b.badge_title,
          badge_description: b.badge_description ?? "",
          subject: b.subject ?? null,
          earned_at: b.earned_at || new Date().toISOString(),
        }));

        let badgeRes = await supabase
          .from("student_badges")
          .upsert(badgeRows, { onConflict: "student_key,badge_code", ignoreDuplicates: true });
        if (badgeRes.error) {
          badgeRes = await supabase.from("student_badges").insert(badgeRows);
        }
        if (!badgeRes.error || badgeRes.error.code === "23505") {
          syncedBadges += badgeRows.length;
        } else {
          errors.push(`badges(${studentKey}): ${badgeRes.error.message}`);
        }
      }

      if (errors.length > 0) {
        console.error("[API /api/student/sync] sync_batch partial errors:", errors);
      }

      return NextResponse.json({
        ok: true,
        supabaseConfigured: true,
        syncedToSupabase: errors.length === 0,
        syncedStudents,
        syncedAttempts,
        syncedBadges,
        errors: errors.slice(0, 5),
      });
    }

    return NextResponse.json(
      { ok: false, error: "Aksi sinkronisasi siswa tidak dikenali." },
      { status: 400 }
    );
  } catch (err) {
    console.error("[API /api/student/sync] Unexpected error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Gagal memproses sinkronisasi siswa.",
      },
      { status: 400 }
    );
  }
}
