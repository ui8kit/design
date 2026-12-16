// Skins: skins/<id>.json, in the order of skins/index.json. A skin is a set of shadcn tokens for light and dark,
// a base radius, two font families and four shadows. See docs/adding-a-skin.md.
import fs from "node:fs";
import path from "node:path";
import { toHex8 } from "../core/color";

export const TOKENS = [
  "background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground",
  "secondary", "secondary-foreground", "muted", "muted-foreground", "accent", "accent-foreground", "destructive",
  "destructive-foreground", "border", "input", "ring", "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "sidebar",
  "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground", "sidebar-accent", "sidebar-accent-foreground",
  "sidebar-border", "sidebar-ring",
] as const;
export type Token = (typeof TOKENS)[number];
export const SHADOWS = ["xs", "sm", "md", "lg"] as const;
export type ShadowLayer = { x: number; y: number; blur: number; spread: number; color: string };

export interface Skin {
  id: string; name: string; description?: string; radius: number;
  fonts: { sans: string; mono: string };
  fontStyles: { normal: string; medium: string; semibold: string; bold: string };
  light: Record<Token, string>; dark: Record<Token, string>;
  shadows: { light: Record<string, string>; dark: Record<string, string> };
}

/** "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(...)" -> two layers (a one-layer value gets a transparent second) */
export function parseShadow(css: string): [ShadowLayer, ShadowLayer] {
  const layers = css.split(/,(?![^(]*\))/).map((s) => s.trim()).filter(Boolean).map((s) => {
    const color = /(oklch|hsl|rgb)a?\([^)]*\)|#[0-9a-f]+/i.exec(s)?.[0] ?? "#00000000";
    const nums = s.replace(color, "").trim().split(/\s+/).map((v) => parseFloat(v) || 0);
    return { x: nums[0] ?? 0, y: nums[1] ?? 0, blur: nums[2] ?? 0, spread: nums[3] ?? 0, color: toHex8(color) };
  });
  const a = layers[0]!;
  const b = layers[1] ?? { x: 0, y: 0, blur: 0, spread: 0, color: "#00000000" };
  return [a, b];
}

export function loadSkins(root: string, only?: string[]): Skin[] {
  const dir = path.join(root, "skins");
  const order: string[] = JSON.parse(fs.readFileSync(path.join(dir, "index.json"), "utf8")).order;
  return order.filter((id) => !only || only.includes(id)).map((id) => {
    const s = JSON.parse(fs.readFileSync(path.join(dir, id + ".json"), "utf8")) as Skin;
    for (const m of ["light", "dark"] as const) for (const t of TOKENS) if (!s[m][t]) throw new Error("skin " + id + ": " + m + "." + t + " missing");
    return s;
  });
}
