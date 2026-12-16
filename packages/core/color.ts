// Colour parsing for skin files: oklch(), hsl(), rgb() and hex -> 8-digit hex (sRGB, gamut-clamped).
// Only skins/ and the foundations read raw colours; every node in the file binds a variable instead.

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const toHex = (r: number, g: number, b: number, a = 1) =>
  "#" + [r, g, b, a].map((v) => Math.round(clamp01(v) * 255).toString(16).padStart(2, "0")).join("");

function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

/** OKLCH (L 0..1, C, H degrees) -> sRGB 0..1 (Bjorn Ottosson's OKLab matrices). */
export function oklchToRgb(L: number, C: number, H: number): [number, number, number] {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h), b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  return [
    linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)];
}

const num = (s: string, pct = 1) => (s.endsWith("%") ? (parseFloat(s) / 100) * pct : parseFloat(s));

/** Any CSS colour the skins use -> "#rrggbbaa". Throws on anything else. */
export function toHex8(css: string): string {
  const v = css.trim();
  if (/^#[0-9a-f]{3,8}$/i.test(v)) {
    let h = v.slice(1);
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
    if (h.length === 6) h += "ff";
    return "#" + h.toLowerCase();
  }
  const m = v.match(/^(oklch|hsl|rgb)a?\(([^)]*)\)$/i);
  if (!m) throw new Error(`unsupported colour: ${css}`);
  const [body, alphaPart] = m[2]!.split("/").map((x) => x.trim());
  const parts = body!.replace(/,/g, " ").split(/\s+/).filter(Boolean);
  const alpha = alphaPart !== undefined ? num(alphaPart) : parts.length === 4 ? num(parts[3]!) : 1;
  const fn = m[1]!.toLowerCase();
  let rgb: [number, number, number];
  if (fn === "oklch") rgb = oklchToRgb(num(parts[0]!), num(parts[1]!, 0.4), parseFloat(parts[2] ?? "0") || 0);
  else if (fn === "hsl") rgb = hslToRgb(parseFloat(parts[0]!), num(parts[1]!), num(parts[2]!));
  else rgb = [num(parts[0]!, 255) / 255, num(parts[1]!, 255) / 255, num(parts[2]!, 255) / 255];
  return toHex(rgb[0], rgb[1], rgb[2], alpha);
}

/** The same colour with its alpha multiplied (for derived tokens such as the focus ring). */
export function withAlpha(hex8: string, alpha: number): string {
  const a = parseInt(hex8.slice(7, 9), 16) / 255;
  return hex8.slice(0, 7) + Math.round(clamp01(a * alpha) * 255).toString(16).padStart(2, "0");
}
