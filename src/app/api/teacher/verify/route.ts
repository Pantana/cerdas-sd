import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { pin?: string };
    const expectedPin = (process.env.TEACHER_PIN || "123456").trim();
    const submittedPin = String(body.pin ?? "").trim();

    if (!submittedPin || submittedPin !== expectedPin) {
      return NextResponse.json(
        { ok: false, error: "PIN Guru salah. Silakan coba lagi." },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Permintaan verifikasi PIN tidak valid." },
      { status: 400 }
    );
  }
}
