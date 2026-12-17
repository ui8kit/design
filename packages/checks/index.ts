// The gates of the build. Each returns findings; scripts/check.ts fails on any.
//   ATOM001 a component uses a component of its own level or above
//   ATOM002 a screen holds a styled layer (paint, effect, text or vector) of its own
//   ATOM003 an instance of a component the kit does not define
//   TOKEN001 a fill or stroke without a variable binding (a raw colour)
//   TOKEN002 a corner radius without a radius variable (except 0 and full)
//   GRID001 padding or gap off the grid (8 px; 4 px only inside controls and small elements)
//   GRID002 padding or gap not bound to a space/N variable
//   GRID003 a fixed width or height off the 8 px grid (4 px only for small elements; 1 px hairlines and the
//           375 px device width are allowed)
//   GRID004 a standard control (Button, Input, Select) that is not 32, 40 or 48 px high
//   GRID005 a measured height (or a desktop screen block width) off the grid, read back from the built file
//   TEXT001 Cyrillic characters (the repository and the files are English only)
// The 8 + 4 rule is documented in docs/grid.md.
import fs from "node:fs";
import path from "node:path";
import { LEVEL_RANK, type Kit } from "../core/kit";
import type { FNode } from "../core/node";

export interface Finding { rule: string; where: string; message: string }

/** controls: 4 px steps are allowed for their inner padding and gaps (rule 03 of ui8kit/contract) */
export const CONTROLS = new Set(["Button", "Input", "Textarea", "Select", "Select Option", "Checkbox", "Radio", "Switch", "Badge"]);
/** small elements: inner spacing and their own size may use 4 px steps */
export const SMALL = new Set(["Icon", "Badge", "Checkbox", "Radio", "Switch", "Separator", "Progress", "Meter", "Delta", "Chip", "Avatar", "Status Dot"]);
/** the only heights a standard control may have */
export const CONTROL_HEIGHTS: Record<string, number[]> = { Button: [32, 40, 48], Input: [32, 40, 48], Select: [32, 40, 48] };
export const HAIRLINE = 1;
/** device widths (not grid multiples): the phone frame and its content width */
export const VIEWPORT_W = new Set([375, 343]);
export const innerStep = (name: string) => (CONTROLS.has(name) || SMALL.has(name) ? 4 : 8);
export const sizeStep = (name: string) => (SMALL.has(name) ? 4 : 8);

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
  const check = (n: FNode, trail: string, step: number, sizeStep: number | null) => {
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
    if (sizeStep) for (const k of ["width", "height"]) {
      const v = p[k];
      const fixed = k === "width" ? p.sizingH === "fixed" : p.sizingV === "fixed";
      if (typeof v === "number" && fixed && v !== HAIRLINE && !VIEWPORT_W.has(v) && v % sizeStep) out.push({ rule: "GRID003", where: trail, message: k + " " + v + " px is off the " + sizeStep + " px grid" });
    }
  };
  for (const b of kit.built.values()) {
    if (b.def.level === "foundation") continue;
    const inner = innerStep(b.def.name), size = sizeStep(b.def.name);
    for (const v of b.spec.variants ?? [{ name: "", node: b.spec.node }]) {
      const where = b.def.name + (v.name ? " [" + v.name + "]" : "");
      walk(v.node, (n, t) => { if (n.type === "instance") return false; check(n, t, inner, b.def.name === "Icon" ? null : size); }, where);
      const h = v.node.props?.height;
      if (CONTROL_HEIGHTS[b.def.name] && v.node.props?.sizingV === "fixed" && !CONTROL_HEIGHTS[b.def.name]!.includes(h))
        out.push({ rule: "GRID004", where, message: "height " + h + " px: a " + b.def.name + " is " + CONTROL_HEIGHTS[b.def.name]!.join(", ") + " px high" });
    }
  }
  for (const s of screens) walk(s.node, (n, t) => { if (n.type === "instance") return false; check(n, t, 8, 8); });
  return out;
}

/** a node of a FigCraft document JSON (figcraft-cli convert x.fig x.json) */
interface DocNode { type: string; name: string; width: number; height: number; children?: number[]; child_layout?: { sizing_h?: string } }
export interface MeasuredDoc { nodes: Record<string, DocNode>; pages: number[] }

/** GRID005: the sizes FigCraft measures after auto layout. Every component variant and every block of a screen
 *  must have a height on the 8 px grid (4 px for the small elements); blocks of desktop screens also need a
 *  width on the grid unless they hug their content. Hug widths follow their text and are not checked. */
export function measured(doc: MeasuredDoc, id: string): Finding[] {
  const out: Finding[] = [];
  const N = (i: number) => doc.nodes[String(i)]!;
  const off = (v: number, s: number) => Math.abs(v - Math.round(v)) > 0.01 || Math.round(v) % s !== 0;
  const page = (name: string) => doc.pages.map(N).find((p) => p.name === name);
  const comps = (n: DocNode, set?: string): Array<[string, DocNode]> => {
    if (n.type === "componentSet") return (n.children ?? []).map((c) => [n.name, N(c)] as [string, DocNode]);
    if (n.type === "component") return [[set ?? n.name, n]];
    if (n.type === "frame" || n.type === "page") return (n.children ?? []).flatMap((c) => comps(N(c)));
    return [];
  };
  for (const pn of ["Primitives", "Components", "Patterns", "Templates"]) {
    const p = page(pn); if (!p) continue;
    for (const [set, c] of comps(p)) {
      if (c.height === HAIRLINE || c.width === HAIRLINE) continue;
      const step = sizeStep(set);
      if (off(c.height, step)) out.push({ rule: "GRID005", where: id + " / " + set + " [" + c.name + "]", message: "measured height " + +c.height.toFixed(2) + " px is off the " + step + " px grid" });
    }
  }
  const screens = page("Screens");
  for (const top of screens?.children ?? []) {
    const root = N(top);
    const desktop = root.width >= 1024;
    const visit = (i: number, trail: string) => {
      const n = N(i);
      const t = trail + " > " + n.name;
      if (n.type !== "frame" && n.type !== "instance") return;
      if (n.height !== HAIRLINE && off(n.height, 8)) out.push({ rule: "GRID005", where: id + " / " + t, message: "measured height " + +n.height.toFixed(2) + " px is off the 8 px grid" });
      if (desktop && n.type === "frame" && n.child_layout?.sizing_h !== "hug" && off(n.width, 8)) out.push({ rule: "GRID005", where: id + " / " + t, message: "measured width " + +n.width.toFixed(2) + " px is off the 8 px grid" });
      if (n.type === "frame") for (const c of n.children ?? []) visit(c, t);
    };
    for (const c of root.children ?? []) visit(c, root.name);
  }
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
