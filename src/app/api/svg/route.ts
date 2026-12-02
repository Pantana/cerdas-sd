import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import { sanitizeInlineSvg } from "@/lib/svg-sanitizer";
import {
  normalizeSvgSlug,
  SEEDED_SVG_ILLUSTRATIONS,
} from "@/lib/svg-bank";
import type { SvgIllustrationRecord } from "@/types/student";

function isPinAuthorized(pin: unknown): boolean {
  const expected = (process.env.TEACHER_PIN || "123456").trim();
  return typeof pin === "string" && pin.trim() === expected;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slugParam = searchParams.get("slug");
  const supabase = getSupabaseServerClient();

  if (slugParam) {
    const slug = normalizeSvgSlug(slugParam);
    if (supabase) {
      const { data, error } = await supabase
        .from("svg_illustrations")
        .select("slug, title, subject, grade, tags, svg_code, created_at")
        .eq("slug", slug)
        .maybeSingle();

      if (!error && data) {
        const cleanSvg = sanitizeInlineSvg(String(data.svg_code));
        if (cleanSvg) {
          return NextResponse.json({
            item: {
              slug: String(data.slug),
              title: String(data.title),
              subject: String(data.subject),
              grade: typeof data.grade === "number" ? data.grade : null,
              tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
              svg_code: cleanSvg,
              created_at: data.created_at ? String(data.created_at) : undefined,
              source: "supabase",
            } satisfies SvgIllustrationRecord,
          });
        }
      }
    }

    const seeded = SEEDED_SVG_ILLUSTRATIONS.find((s) => s.slug === slug) ?? null;
    return NextResponse.json({ item: seeded });
  }

  const merged = new Map<string, SvgIllustrationRecord>();
  for (const s of SEEDED_SVG_ILLUSTRATIONS) {
    merged.set(s.slug, s);
  }

  if (supabase) {
    const { data, error } = await supabase
      .from("svg_illustrations")
      .select("slug, title, subject, grade, tags, svg_code, created_at")
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      for (const row of data) {
        const cleanSvg = sanitizeInlineSvg(String(row.svg_code));
        if (!cleanSvg) continue;
        merged.set(String(row.slug), {
          slug: String(row.slug),
          title: String(row.title),
          subject: String(row.subject),
          grade: typeof row.grade === "number" ? row.grade : null,
          tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
          svg_code: cleanSvg,
          created_at: row.created_at ? String(row.created_at) : undefined,
          source: "supabase",
        });
      }
    }
  }

  return NextResponse.json({ items: Array.from(merged.values()) });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<SvgIllustrationRecord> & {
      pin?: string;
    };

    if (!isPinAuthorized(body.pin)) {
      return NextResponse.json(
        { error: "PIN Guru tidak valid untuk menyimpan ilustrasi SVG." },
        { status: 401 }
      );
    }

    const slug = normalizeSvgSlug(String(body.slug ?? ""));
    const title = String(body.title ?? "").trim();
    const subject = String(body.subject ?? "Umum").trim();
    const grade =
      typeof body.grade === "number" && body.grade >= 1 && body.grade <= 6
        ? body.grade
        : null;
    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
      : [];
    const cleanSvg = sanitizeInlineSvg(String(body.svg_code ?? ""));

    if (!slug || !title || !cleanSvg) {
      return NextResponse.json(
        { error: "Slug, judul, dan kode SVG yang valid wajib diisi." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    let syncedToSupabase = false;
    if (supabase) {
      const { error } = await supabase.from("svg_illustrations").upsert(
        {
          slug,
          title,
          subject,
          grade,
          tags,
          svg_code: cleanSvg,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "slug" }
      );
      if (!error) syncedToSupabase = true;
    }

    return NextResponse.json({
      ok: true,
      syncedToSupabase,
      item: {
        slug,
        title,
        subject,
        grade,
        tags,
        svg_code: cleanSvg,
        source: syncedToSupabase ? "supabase" : "local",
      } satisfies SvgIllustrationRecord,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses penyimpanan ilustrasi SVG." },
      { status: 500 }
    );
  }
}
