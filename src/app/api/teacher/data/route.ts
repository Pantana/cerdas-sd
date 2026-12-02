import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import type { GradeLevel, SchoolTrack } from "@/types/agents";

function isPinAuthorized(pin: unknown): boolean {
  const expected = (process.env.TEACHER_PIN || "123456").trim();
  return typeof pin === "string" && pin.trim() === expected;
}

type TeacherDataAction =
  | { action: "reset_all"; pin?: string }
  | { action: "delete_student"; pin?: string; studentKey?: string }
  | { action: "delete_attempt"; pin?: string; attemptId?: string; studentKey?: string }
  | {
      action: "update_student_grade";
      pin?: string;
      studentKey?: string;
      schoolTrack?: SchoolTrack;
      grade?: GradeLevel;
    };

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<TeacherDataAction>;

    if (!isPinAuthorized(body.pin)) {
      return NextResponse.json(
        { ok: false, error: "PIN Guru tidak valid untuk mengubah data rapor." },
        { status: 401 }
      );
    }

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        ok: true,
        supabaseSynced: false,
        supabaseWarning: "Supabase belum aktif; perubahan hanya diterapkan pada data lokal.",
      });
    }

    switch (body.action) {
      case "reset_all": {
        // Hapus isi 3 tabel rapor (biarkan svg_illustrations tetap utuh)
        const delAttempts = await supabase
          .from("quiz_attempts")
          .delete()
          .neq("student_key", "");
        const delBadges = await supabase
          .from("student_badges")
          .delete()
          .neq("student_key", "");
        const delStudents = await supabase
          .from("students")
          .delete()
          .neq("student_key", "");

        const err = delAttempts.error || delBadges.error || delStudents.error;
        if (err) {
          return NextResponse.json({
            ok: true,
            supabaseSynced: false,
            supabaseWarning: `Data lokal dibersihkan, tetapi Supabase menolak penghapusan (${err.message}). Pastikan policy & GRANT DELETE sudah dijalankan di Supabase SQL Editor.`,
          });
        }

        return NextResponse.json({ ok: true, supabaseSynced: true });
      }

      case "delete_student": {
        const studentKey = String(body.studentKey ?? "").trim().toLowerCase();
        if (!studentKey) {
          return NextResponse.json(
            { ok: false, error: "studentKey wajib diisi." },
            { status: 400 }
          );
        }

        const delAttempts = await supabase
          .from("quiz_attempts")
          .delete()
          .eq("student_key", studentKey);
        const delBadges = await supabase
          .from("student_badges")
          .delete()
          .eq("student_key", studentKey);
        const delStudent = await supabase
          .from("students")
          .delete()
          .eq("student_key", studentKey);

        const err = delAttempts.error || delBadges.error || delStudent.error;
        if (err) {
          return NextResponse.json({
            ok: true,
            supabaseSynced: false,
            supabaseWarning: `Data lokal siswa dihapus, tetapi Supabase menolak penghapusan (${err.message}). Pastikan policy & GRANT DELETE sudah aktif.`,
          });
        }

        return NextResponse.json({ ok: true, supabaseSynced: true });
      }

      case "delete_attempt": {
        const attemptId = String(body.attemptId ?? "").trim();
        const studentKey = String(body.studentKey ?? "").trim().toLowerCase();
        if (!attemptId) {
          return NextResponse.json(
            { ok: false, error: "attemptId wajib diisi." },
            { status: 400 }
          );
        }

        const delRes = await supabase
          .from("quiz_attempts")
          .delete()
          .eq("id", attemptId);

        if (delRes.error) {
          return NextResponse.json({
            ok: true,
            supabaseSynced: false,
            supabaseWarning: `Riwayat lokal dihapus, tetapi Supabase menolak penghapusan (${delRes.error.message}). Pastikan policy & GRANT DELETE sudah aktif.`,
          });
        }

        // Hitung ulang total bintang siswa di Supabase dari sisa quiz_attempts
        if (studentKey) {
          const { data: remaining } = await supabase
            .from("quiz_attempts")
            .select("stars_earned")
            .eq("student_key", studentKey);

          if (Array.isArray(remaining)) {
            const nextStars = remaining.reduce(
              (sum, row) => sum + Number(row.stars_earned ?? 0),
              0
            );
            await supabase
              .from("students")
              .update({
                total_stars: nextStars,
                updated_at: new Date().toISOString(),
              })
              .eq("student_key", studentKey);
          }
        }

        return NextResponse.json({ ok: true, supabaseSynced: true });
      }

      case "update_student_grade": {
        const studentKey = String(body.studentKey ?? "").trim().toLowerCase();
        const schoolTrack: SchoolTrack = body.schoolTrack === "MI" ? "MI" : "SD";
        const gradeNum = Number(body.grade);
        if (!studentKey || !Number.isInteger(gradeNum) || gradeNum < 1 || gradeNum > 6) {
          return NextResponse.json(
            { ok: false, error: "Data siswa atau kelas tidak valid." },
            { status: 400 }
          );
        }

        const upd = await supabase
          .from("students")
          .update({
            school_track: schoolTrack,
            grade: gradeNum,
            updated_at: new Date().toISOString(),
          })
          .eq("student_key", studentKey);

        if (upd.error) {
          return NextResponse.json({
            ok: true,
            supabaseSynced: false,
            supabaseWarning: `Kelas lokal diperbarui, tetapi Supabase gagal memperbarui (${upd.error.message}).`,
          });
        }

        return NextResponse.json({ ok: true, supabaseSynced: true });
      }

      default:
        return NextResponse.json(
          { ok: false, error: "Aksi pengelolaan data tidak dikenali." },
          { status: 400 }
        );
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "Permintaan pengelolaan data tidak valid." },
      { status: 400 }
    );
  }
}
