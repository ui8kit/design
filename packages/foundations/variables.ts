// Variable collections:
//   Skin    one mode per skin: raw values (colour/<token>/light|dark, size/radius-*, font/*, shadow/*)
//   Theme   modes Light and Dark: the semantic tokens every layer binds (aliases into Skin)
//   Spacing one mode "8+4": space/N = N x 4 px
// A frame switches the skin with its Skin mode and light/dark with its Theme mode.
import { toHex8, withAlpha } from "../core/color";
import { SPACE_STEPS } from "../core/node";
import { SHADOWS, TOKENS, parseShadow, type Skin } from "./skins";

/** The kit radius scale: multipliers of the skin's base radius (--radius), the same for every skin. */
export const RADIUS_SCALE: Record<string, number> = { sm: 0.6, md: 0.8, lg: 1, xl: 1.4 };
/** Derived tokens (not in shadcn): focus and invalid rings as translucent colours. */
export const DERIVED = [
  { name: "ring-focus", from: "ring", alpha: 0.5, why: "focus-visible:ring-ring/50 (a bound variable cannot carry its own alpha)" },
  { name: "ring-invalid", from: "destructive", alpha: 0.2, why: "aria-invalid:ring-destructive/20" },
  { name: "overlay", from: "foreground", alpha: 0.5, why: "the dialog scrim (bg-black/50 in shadcn; tokens only here)" },
] as const;

const scopesOf = (t: string) =>
  /foreground/.test(t) ? ["TEXT_FILL", "SHAPE_FILL", "STROKE_COLOR"] :
  /border|input|ring/.test(t) ? ["STROKE_COLOR", "FRAME_FILL", "SHAPE_FILL"] : ["FRAME_FILL", "SHAPE_FILL", "STROKE_COLOR"];

export function collections(skins: Skin[]) {
  const modes = skins.map((s) => s.name);
  const skinVars: any[] = [];
  const themeVars: any[] = [];
  const per = (f: (s: Skin) => any) => Object.fromEntries(skins.map((s) => [s.name, f(s)]));
  const both = (name: string) => ({ Light: { alias: name + "/light" }, Dark: { alias: name + "/dark" } });
  for (const t of TOKENS) {
    for (const m of ["light", "dark"] as const) skinVars.push({ name: "color/" + t + "/" + m, type: "color", values: per((s) => toHex8(s[m][t])), scopes: [], description: "--" + t + " (" + m + ")" });
    themeVars.push({ name: t, type: "color", values: both("color/" + t), scopes: scopesOf(t), description: "--" + t, codeSyntax: { WEB: "var(--" + t + ")" } });
  }
  for (const d of DERIVED) {
    for (const m of ["light", "dark"] as const) skinVars.push({ name: "color/" + d.name + "/" + m, type: "color", values: per((s) => withAlpha(toHex8(s[m][d.from as keyof Skin["light"]]), d.alpha)), scopes: [], description: d.why });
    themeVars.push({ name: d.name, type: "color", values: both("color/" + d.name), scopes: ["STROKE_COLOR", "EFFECT_COLOR", "FRAME_FILL"], description: "derived: " + d.why });
  }
  skinVars.push({ name: "size/radius", type: "number", values: per((s) => s.radius), scopes: ["CORNER_RADIUS"], description: "--radius (base)" });
  for (const [k, mult] of Object.entries(RADIUS_SCALE)) {
    skinVars.push({ name: "size/radius-" + k, type: "number", values: per((s) => Math.round(s.radius * mult * 100) / 100), scopes: ["CORNER_RADIUS"], description: "--radius-" + k + " = --radius x " + mult });
    themeVars.push({ name: "radius-" + k, type: "number", values: { Light: { alias: "size/radius-" + k }, Dark: { alias: "size/radius-" + k } }, scopes: ["CORNER_RADIUS"], description: "--radius x " + mult, codeSyntax: { WEB: "var(--radius-" + k + ")" } });
  }
  for (const f of ["sans", "mono"] as const) {
    skinVars.push({ name: "font/" + f, type: "string", values: per((s) => s.fonts[f]), scopes: ["FONT_FAMILY"], description: "--font-" + f });
    themeVars.push({ name: "font-" + f, type: "string", values: { Light: { alias: "font/" + f }, Dark: { alias: "font/" + f } }, scopes: ["FONT_FAMILY"], description: "--font-" + f });
  }
  for (const w of ["normal", "medium", "semibold", "bold"] as const) {
    skinVars.push({ name: "font/style-" + w, type: "string", values: per((s) => s.fontStyles[w]), scopes: ["FONT_STYLE"], description: "font-" + w + " as a font style of the skin's family" });
    themeVars.push({ name: "font-style-" + w, type: "string", values: { Light: { alias: "font/style-" + w }, Dark: { alias: "font/style-" + w } }, scopes: ["FONT_STYLE"], description: "font-" + w });
  }
  for (const sh of SHADOWS) for (const i of [0, 1]) for (const f of ["x", "y", "blur", "spread", "color"] as const) {
    for (const m of ["light", "dark"] as const) skinVars.push({ name: "shadow/" + sh + "/" + i + "/" + f + "/" + m, type: f === "color" ? "color" : "number", values: per((s) => parseShadow(s.shadows[m][sh]!)[i]![f]), scopes: [], description: "--shadow-" + sh + " layer " + i + " (" + m + ")" });
    themeVars.push({ name: "shadow-" + sh + "/" + i + "/" + f, type: f === "color" ? "color" : "number", values: both("shadow/" + sh + "/" + i + "/" + f), scopes: f === "color" ? ["EFFECT_COLOR"] : ["EFFECT_FLOAT"], description: "--shadow-" + sh });
  }
  const spacing = { name: "Spacing", modes: ["8+4"], variables: SPACE_STEPS.map((n) => ({ name: "space/" + n, type: "float", values: { "8+4": n * 4 }, scopes: ["GAP", "WIDTH_HEIGHT"], description: n * 4 + "px" + (n % 2 ? " (4px step: inside controls only)" : ""), codeSyntax: { WEB: "calc(var(--spacing) * " + n + ")" } })) };
  return [{ name: "Skin", modes, variables: skinVars }, { name: "Theme", modes: ["Light", "Dark"], variables: themeVars }, spacing];
}
