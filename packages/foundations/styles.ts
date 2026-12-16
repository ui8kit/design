// Text styles (text-<size>/<weight>, mono/text-<size>/<weight>) and effect styles (shadow-*, ring/*).
// Font family and font style bind Theme variables, so a text follows the skin of its frame.
import { TEXT_SIZES, textStyle, type TextSize, type Weight } from "../core/node";
import { SHADOWS, type Skin } from "./skins";

export const WEIGHTS: Weight[] = ["normal", "medium", "semibold", "bold"];
export const MONO_SIZES: TextSize[] = ["xs", "sm"];

export function styles(skins: Skin[]) {
  const first = skins[0]!;
  const out: any[] = [];
  for (const [size, [fs, lh]] of Object.entries(TEXT_SIZES) as Array<[TextSize, [number, number]]>) for (const w of WEIGHTS)
    out.push({ type: "text", name: textStyle(size, w), description: "text-" + size + " font-" + w + " (" + fs + "/" + lh + "), font-sans",
      value: { fontFamily: first.fonts.sans, fontStyle: first.fontStyles[w], fontSize: fs, lineHeight: lh, letterSpacing: 0 },
      bind: { fontFamily: "font-sans", fontStyle: "font-style-" + w } });
  for (const size of MONO_SIZES) for (const w of ["normal", "medium"] as Weight[]) {
    const [fs, lh] = TEXT_SIZES[size];
    out.push({ type: "text", name: textStyle(size, w, true), description: "text-" + size + " font-" + w + " (" + fs + "/" + lh + "), font-mono",
      value: { fontFamily: first.fonts.mono, fontStyle: w === "medium" ? "Medium" : "Regular", fontSize: fs, lineHeight: lh, letterSpacing: 0 },
      bind: { fontFamily: "font-mono" } });
  }
  for (const sh of SHADOWS) {
    const bind: Record<string, string> = {};
    for (const i of [0, 1]) for (const [k, f] of [["offsetX", "x"], ["offsetY", "y"], ["radius", "blur"], ["spread", "spread"], ["color", "color"]]) bind["effects/" + i + "/" + k] = "shadow-" + sh + "/" + i + "/" + f;
    out.push({ type: "effect", name: "shadow-" + sh, description: "--shadow-" + sh + " of the skin (two layers)",
      value: [0, 1].map(() => ({ type: "dropShadow", color: "#0000001a", offsetX: 0, offsetY: 1, radius: 3, spread: 0 })), bind });
  }
  for (const [name, token, why] of [["ring/focus", "ring-focus", "focus-visible:ring-[3px] ring-ring/50"], ["ring/invalid", "ring-invalid", "aria-invalid:ring-destructive/20"]] as const)
    out.push({ type: "effect", name, description: why + " (a 3px spread shadow)", value: [{ type: "dropShadow", color: "#00000080", offsetX: 0, offsetY: 0, radius: 0, spread: 3 }], bind: { "effects/0/color": token } });
  return out;
}
