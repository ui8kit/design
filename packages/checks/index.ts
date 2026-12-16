// The gates of the build. Each returns findings; scripts/check.ts fails on any.
//   ATOM001 a component uses a component of its own level or above
//   ATOM002 a screen holds a styled layer (paint, effect, text or vector) of its own
//   ATOM003 an instance of a component the kit does not define
//   TOKEN001 a fill or stroke without a variable binding (a raw colour)
//   TOKEN002 a corner radius without a radius variable (except 0 and full)
//   GRID001 padding or gap off the grid (8 px; 4 px inside controls)
//   GRID002 padding or gap not bound to a space/N variable
//   GRID003 a fixed size of a primitive or component off the grid (hairlines of 1 px are allowed)
//   TEXT001 Cyrillic characters (the repository and the files are English only)
import fs from "node:fs";
import path from "node:path";
import { LEVEL_RANK, type Kit } from "../core/kit";
import type { FNode } from "../core/node";

export interface Finding { rule: string; where: string; message: string }

/** the controls scope of rule 03 (ui8kit/contract): 4 px steps are allowed inside these */
export const CONTROLS = new Set(["Button", "Input", "Textarea", "Select", "Select Option", "Checkbox", "Radio", "Switch", "Badge"]);

function walk(n: FNode, f: (n: FNode, trail: string) => boolean | void, trail = "") {
  const t = trail ? trail + " > " + (n.name ?? n.type) : n.name ?? n.type;
  if (f(n, t) === false) return;
  for (const c of n.children ?? []) walk(c, f, t);
}

export function atomic(kit: Kit, screens: Array<{ name: string; node: FNode }>): Finding[] {
  const out: Finding[] = [];
  for (const b of kit.built.values()) {
    const own = LEVEL_RANK[b.def.level];
    for (const r of b.refs) {
      const lv = kit.levelOf(r);
      if (!lv) out.push({ rule: "ATOM003", where: b.def.name, message: "uses unknown " + r });
      else if (LEVEL_RANK[lv] >= own) out.push({ rule: "ATOM001", where: b.def.name, message: b.def.level + " uses " + r + " (" + lv + ")" });
    }
  }
  for (const s of screens) {
    walk(s.node, (n, trail) => {
      if (n.type === "instance") { if (!kit.defs.has(n.component)) out.push({ rule: "ATOM003", where: trail, message: "unknown " + n.component }); return false; }
      if (n === s.node) { if (n.styles?.length || n.props?.stroke) out.push({ rule: "ATOM002", where: trail, message: "the screen root may only bind its canvas fill" }); return; }
      if (n.type !== "frame") out.push({ rule: "ATOM002", where: trail, message: "a " + n.type + " layer in a screen: use a Text or Icon instance" });
      else if (n.props?.fills || n.props?.stroke || n.styles?.length) out.push({ rule: "ATOM002", where: trail, message: "a styled frame in a screen: make it a component" });
    });
  }
  return out;
}

function tokenNode(n: FNode, trail: string, out: Finding[]) {
  const p = n.props ?? {}, b = n.bind ?? {};
  (p.fills ?? []).forEach((_: unknown, i: number) => { if (!b["fills/" + i + "/color"]) out.push({ rule: "TOKEN001", where: trail, message: "fill " + i + " is not bound" }); });
  if (p.fill && p.fill !== "none" && !b.fill) out.push({ rule: "TOKEN001", where: trail, message: "fill is not bound" });
  if (p.stroke && !b.stroke) out.push({ rule: "TOKEN001", where: trail, message: "stroke is not bound" });
  if (n.type === "vector" && !b.stroke) out.push({ rule: "TOKEN001", where: trail, message: "glyph stroke is not bound" });
  if (p.cornerRadius && p.cornerRadius !== 9999 && !b.cornerRadius) out.push({ rule: "TOKEN002", where: trail, message: "radius " + p.cornerRadius + " is not bound" });
  for (const o of n.overrides ?? []) if (o.props?.stroke || o.props?.fill) { if (!o.bind) out.push({ rule: "TOKEN001", where: trail + " override", message: "override paint is not bound" }); }
}

export function tokens(spec: FNode): Finding[] {
  const out: Finding[] = [];
  for (const page of spec.pages) {
    for (const c of page.components ?? []) for (const v of c.variants ?? [{ name: "", node: c.node }]) walk(v.node, (n, t) => tokenNode(n, t, out), page.name + " / " + c.name + (v.name ? " [" + v.name + "]" : ""));
    for (const f of page.frames ?? []) walk(f, (n, t) => tokenNode(n, t, out), page.name);
  }
  return out;
}

export function grid(kit: Kit, screens: Array<{ name: string; node: FNode }>): Finding[] {
  const out: Finding[] = [];
  const check = (n: FNode, trail: string, step: number, sizes: boolean) => {
    if (n.type !== "frame") return;
    const p = n.props ?? {}, b = n.bind ?? {};
    const pads: number[] = p.padding ?? [];
    ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"].forEach((k, i) => {
      const v = pads[i] ?? 0;
      if (v % step) out.push({ rule: "GRID001", where: trail, message: k + " " + v + " px is off the " + step + " px grid" });
      else if (v && !b[k]) out.push({ rule: "GRID002", where: trail, message: k + " " + v + " px has no space variable" });
    });
    for (const k of ["gap", "crossGap"]) {
      const v = p[k] ?? 0;
      if (v % step) out.push({ rule: "GRID001", where: trail, message: k + " " + v + " px is off the " + step + " px grid" });
      else if (v && !b[k]) out.push({ rule: "GRID002", where: trail, message: k + " " + v + " px has no space variable" });
    }
    if (sizes) for (const k of ["width", "height"]) {
      const v = p[k];
      const fixed = k === "width" ? p.sizingH === "fixed" : p.sizingV === "fixed";
      if (typeof v === "number" && fixed && v !== 1 && v % step) out.push({ rule: "GRID003", where: trail, message: k + " " + v + " px is off the grid" });
    }
  };
  for (const b of kit.built.values()) {
    if (b.def.level === "foundation") continue;
    const step = CONTROLS.has(b.def.name) ? 4 : 8;
    // sizes: primitives and components; the Icon primitive follows the icon scale (12, 16, 20, 24, 32)
    const sizes = (b.def.level === "primitive" || b.def.level === "component") && b.def.name !== "Icon";
    for (const v of b.spec.variants ?? [{ name: "", node: b.spec.node }]) walk(v.node, (n, t) => { if (n.type === "instance") return false; check(n, t, step, sizes); }, b.def.name + (v.name ? " [" + v.name + "]" : ""));
  }
  for (const s of screens) walk(s.node, (n, t) => { if (n.type === "instance") return false; check(n, t, 8, false); });
  return out;
}

export const CYRILLIC = /[\u0400-\u052F\u1C80-\u1C8F\u2DE0-\u2DFF\uA640-\uA69F]/;
const SKIP_DIRS = new Set([".git", "node_modules", "export", ".cache", "tools", "figma"]);
const BINARY = /\.(fig|figcraft|png|jpg|jpeg|webp|ttf|otf|woff2?|zip|gz)$/i;

export function cyrillicFiles(root: string): Finding[] {
  const out: Finding[] = [];
  const visit = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) visit(p); continue; }
      if (BINARY.test(e.name)) continue;
      fs.readFileSync(p, "utf8").split("\n").forEach((line, i) => { if (CYRILLIC.test(line)) out.push({ rule: "TEXT001", where: path.relative(root, p) + ":" + (i + 1), message: "Cyrillic text" }); });
    }
  };
  visit(root);
  for (const f of ["figma"].flatMap((d) => fs.existsSync(path.join(root, d)) ? fs.readdirSync(path.join(root, d)).filter((x) => x.endsWith(".json")).map((x) => path.join(d, x)) : []))
    if (CYRILLIC.test(fs.readFileSync(path.join(root, f), "utf8"))) out.push({ rule: "TEXT001", where: f, message: "Cyrillic text" });
  return out;
}

export function cyrillicSpec(spec: FNode, where: string): Finding[] {
  const s = JSON.stringify(spec);
  const m = CYRILLIC.exec(s);
  return m ? [{ rule: "TEXT001", where, message: "Cyrillic text near: " + s.slice(Math.max(0, m.index - 40), m.index + 20) }] : [];
}
