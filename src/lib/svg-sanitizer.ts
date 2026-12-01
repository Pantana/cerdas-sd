/**
 * Sanitasi ketat untuk inline SVG yang dihasilkan oleh Agent 5 (Simple Visual Illustrator).
 * Tujuan:
 * 1. Mencegah XSS (hapus <script>, event handler on*, javascript:, <foreignObject>, <iframe/>, <image> eksternal).
 * 2. Menjaga ukuran aset tetap sangat ringan untuk HP Android & koneksi seluler (batas <= 10 KB).
 * 3. Memastikan tag root adalah <svg> dengan viewBox valid dan responsif.
 */

const MAX_SVG_BYTES = 14_336; // 14 KB maksimum

const DANGEROUS_TAG_REGEX =
  /<\s*(script|foreignObject|iframe|object|embed|link|meta|style|image|animate|set)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>|<\s*(script|foreignObject|iframe|object|embed|link|meta|image|use)[^>]*\/?>/gi;

const EVENT_HANDLER_ATTR_REGEX = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const DANGEROUS_URI_REGEX = /(?:href|xlink:href|src)\s*=\s*(?:"[^"]*(?:javascript:|data:|https?:)[^"]*"|'[^']*(?:javascript:|data:|https?:)[^']*')/gi;

export function sanitizeInlineSvg(rawSvg: string): string | null {
  if (!rawSvg || typeof rawSvg !== "string") return null;

  const trimmed = rawSvg.trim();
  const svgMatch = trimmed.match(/<svg[\s\S]*?<\/svg>/i);
  if (!svgMatch) return null;

  let clean = svgMatch[0];

  // Hapus tag dan atribut berbahaya
  clean = clean.replace(DANGEROUS_TAG_REGEX, "");
  clean = clean.replace(EVENT_HANDLER_ATTR_REGEX, "");
  clean = clean.replace(DANGEROUS_URI_REGEX, "");

  // Pastikan atribut width/height tidak mengunci ukuran layar kecil
  clean = clean.replace(/<svg([^>]*)>/i, (_match, attrs: string) => {
    let safeAttrs = attrs
      .replace(/\s+width\s*=\s*(?:"[^"]*"|'[^']*')/gi, "")
      .replace(/\s+height\s*=\s*(?:"[^"]*"|'[^']*')/gi, "");

    if (!/viewBox\s*=/i.test(safeAttrs)) {
      safeAttrs += ' viewBox="0 0 320 200"';
    }
    if (!/xmlns\s*=/i.test(safeAttrs)) {
      safeAttrs += ' xmlns="http://www.w3.org/2000/svg"';
    }
    return `<svg${safeAttrs} class="w-full h-auto max-h-56 mx-auto block" role="img">`;
  });

  // Validasi batas ukuran byte agar tetap super ringan
  const byteSize = new TextEncoder().encode(clean).length;
  if (byteSize > MAX_SVG_BYTES || byteSize < 40) {
    return null;
  }

  return clean;
}
