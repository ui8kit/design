// The component registry: every component set of the kit is a ComponentDef with an atomic level.
// The kit expands the variant axes, lays the variants out on a grid, resolves partial variant names of instances
// and records which set references which (the atomic check reads that graph).
import { type FNode, variantName } from "./node";

export type Level = "foundation" | "primitive" | "component" | "pattern" | "template";
export const LEVELS: Level[] = ["foundation", "primitive", "component", "pattern", "template"];
export const LEVEL_RANK: Record<Level | "screen", number> = { foundation: 0, primitive: 1, component: 2, pattern: 3, template: 4, screen: 5 };
export const LEVEL_TITLE: Record<Level, string> = { foundation: "Foundations", primitive: "Primitives", component: "Components", pattern: "Patterns", template: "Templates" };

export interface Axis { name: string; values: string[]; default?: string }
export interface Property { name: string; type: "text" | "boolean" | "instanceSwap"; ref: string; default: string | boolean; preferred?: string[] }
export interface PropRow { name: string; type: string; figma: string; docs?: string }
export interface Example { name: string; variant?: Record<string, string>; props?: Record<string, unknown>; note?: string }

export interface ComponentDef {
  name: string;               // the Figma component (set) name, e.g. "Button" or "Icon/Plus"
  level: Level;
  group: string;              // the page section it sits in
  description: string;
  source?: string;            // provenance: codegen brick, shadcn recipe, both
  axes?: Axis[];
  properties?: Property[];
  /** skip impossible combinations */
  when?: (v: Record<string, string>) => boolean;
  build: (v: Record<string, string>) => FNode;
  /** documentation frame content */
  anatomy?: string[];
  propsTable?: PropRow[];
  examples?: Example[];
  derived?: string[];          // notes on values derived from shadcn that have no direct UI8Kit equivalent
  /** columns of the variant grid (default: values of the last axis) */
  columns?: number;
}

export interface Built { def: ComponentDef; spec: FNode; variants: string[]; size: { w: number; h: number }; refs: Set<string> }

export function combos(axes: Axis[] = []): Record<string, string>[] {
  let out: Record<string, string>[] = [{}];
  for (const a of axes) out = out.flatMap((o) => a.values.map((v) => ({ ...o, [a.name]: v })));
  return out;
}

// ---- size estimate (for laying variants and frames out before FigCraft measures them) --------------------
const SIZES: Record<string, [number, number]> = { xs: [12, 16], sm: [14, 20], base: [16, 24], lg: [18, 28], xl: [20, 28], "2xl": [24, 32], "3xl": [30, 36], "4xl": [36, 40] };
export function estimate(n: FNode, kit?: Kit): { w: number; h: number } {
  const p = n.props ?? {};
  if (n.type === "text") {
    const m = /text-(\w+)\//.exec(n.styles?.[0] ?? "") ?? [];
    const [fs, lh] = SIZES[m[1] ?? "sm"] ?? [14, 20];
    const w = p.width ?? Math.ceil(String(n.characters).length * fs * 0.56);
    const lines = p.width ? Math.max(1, Math.ceil((String(n.characters).length * fs * 0.56) / p.width)) : 1;
    return { w, h: lh * lines };
  }
  if (n.type === "instance") {
    const b = kit?.sizeOf(n.component, n.variant);
    return { w: p.width ?? b?.w ?? 24, h: p.height ?? b?.h ?? 24 };
  }
  if (n.type === "vector") return { w: 24, h: 24 };
  const kids = (n.children ?? []).filter((c: FNode) => c.props?.visible !== false).map((c: FNode) => estimate(c, kit));
  const pad = p.padding ?? [0, 0, 0, 0];
  const gap = p.gap ?? 0;
  let w = 0, h = 0;
  if (p.layout === "horizontal") {
    if (p.wrap && p.width) { w = p.width; h = Math.max(0, ...kids.map((k: any) => k.h)) * Math.ceil(kids.reduce((s: number, k: any) => s + k.w + gap, 0) / p.width) ; }
    else { w = kids.reduce((s: number, k: any) => s + k.w, 0) + gap * Math.max(0, kids.length - 1); h = Math.max(0, ...kids.map((k: any) => k.h)); }
  } else if (p.layout === "vertical") {
    w = Math.max(0, ...kids.map((k: any) => k.w)); h = kids.reduce((s: number, k: any) => s + k.h, 0) + gap * Math.max(0, kids.length - 1);
  } else { w = p.width ?? 0; h = p.height ?? 0; }
  w += pad[1] + pad[3]; h += pad[0] + pad[2];
  return { w: p.sizingH === "fixed" ? p.width : w, h: p.sizingV === "fixed" ? p.height : h };
}

export class Kit {
  defs = new Map<string, ComponentDef>();
  built = new Map<string, Built>();
  order: string[] = [];

  add(...defs: ComponentDef[]) {
    for (const d of defs) {
      if (this.defs.has(d.name)) throw new Error("duplicate component " + d.name);
      this.defs.set(d.name, d); this.order.push(d.name);
    }
    return this;
  }

  levelOf(name: string): Level | undefined { return this.defs.get(this.setOf(name))?.level; }
  setOf(component: string): string { return this.defs.has(component) ? component : component.split("/").slice(0, -1).join("/") || component; }

  /** the full variant name of a partial one: missing axes take their default (first value) */
  resolve(set: string, partial?: Record<string, string>): string | undefined {
    const d = this.defs.get(set);
    if (!d?.axes?.length) return undefined;
    const full: Record<string, string> = {};
    for (const a of d.axes) {
      const v = partial?.[a.name] ?? a.default ?? a.values[0]!;
      if (!a.values.includes(v)) throw new Error(set + ": no value " + a.name + "=" + v);
      full[a.name] = v;
    }
    for (const k of Object.keys(partial ?? {})) if (!d.axes.some((a) => a.name === k)) throw new Error(set + ": no axis " + k);
    return variantName(full);
  }

  sizeOf(component: string, variant?: any): { w: number; h: number } | undefined {
    const b = this.built.get(component);
    if (!b) return undefined;
    const vs: FNode[] = b.spec.variants ?? [b.spec];
    const name = typeof variant === "string" ? variant : variant ? variantName(variant) : undefined;
    const node = (name ? vs.find((v) => v.name === name) : vs[0])?.node ?? b.spec.node;
    return node ? estimate(node, this) : b.size;
  }

  /** walk a node tree: resolve instance variants, record references */
  link(n: FNode, refs: Set<string>, where: string) {
    if (n.type === "instance") {
      const set = n.component as string;
      if (!this.defs.has(set)) throw new Error(where + ": instance of unknown component " + set);
      refs.add(set);
      const d = this.defs.get(set)!;
      if (d.axes?.length) n.variant = this.resolve(set, typeof n.variant === "string" ? Object.fromEntries(n.variant.split(", ").map((kv: string) => kv.split("="))) : n.variant);
      else delete n.variant;
      if (n.properties) for (const k of Object.keys(n.properties)) if (!d.properties?.some((p) => p.name === k)) throw new Error(where + ": " + set + " has no property " + k);
    }
    for (const c of n.children ?? []) this.link(c, refs, where);
  }

  build(name: string): Built {
    const hit = this.built.get(name);
    if (hit) return hit;
    const d = this.defs.get(name);
    if (!d) throw new Error("unknown component " + name);
    const refs = new Set<string>();
    let spec: FNode;
    const variants: string[] = [];
    if (!d.axes?.length) {
      const node = d.build({});
      this.preBuild(node);
      this.link(node, refs, d.name);
      spec = { name: d.name, node: { ...node, x: 0, y: 0 }, description: d.description };
      if (d.properties?.length) spec.properties = d.properties;
      const b: Built = { def: d, spec, variants, size: estimate(node, this), refs };
      this.built.set(name, b); return b;
    }
    const all = combos(d.axes).filter((v) => !d.when || d.when(v));
    const nodes = all.map((v) => { const node = d.build(v); this.preBuild(node); this.link(node, refs, d.name + " " + variantName(v)); return { v, node, size: estimate(node, this) }; });
    // grid: columns = values of the last axis (or d.columns), rows = the rest
    const last = d.axes[d.axes.length - 1]!;
    const cols = d.columns ?? last.values.length;
    const GAP = 24, M = 24;
    const colW: number[] = Array(cols).fill(0), rowH: number[] = [];
    nodes.forEach((x, i) => { const c = i % cols, r = Math.floor(i / cols); colW[c] = Math.max(colW[c]!, x.size.w); rowH[r] = Math.max(rowH[r] ?? 0, x.size.h); });
    const vars = nodes.map((x, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      const xx = M + colW.slice(0, c).reduce((s, w) => s + w + GAP, 0);
      const yy = M + rowH.slice(0, r).reduce((s, h) => s + h + GAP, 0);
      const vn = variantName(x.v); variants.push(vn);
      return { name: vn, node: { ...x.node, x: Math.round(xx), y: Math.round(yy) } };
    });
    spec = { name: d.name, variants: vars, setProps: { fill: "none", x: 0, y: 0 }, description: d.description };
    if (d.properties?.length) spec.properties = d.properties;
    const size = { w: M * 2 + colW.reduce((s, w) => s + w, 0) + GAP * (cols - 1), h: M * 2 + rowH.reduce((s, h) => s + h, 0) + GAP * (rowH.length - 1) };
    const b: Built = { def: d, spec, variants, size, refs };
    this.built.set(name, b);
    return b;
  }

  /** build referenced components first so their sizes are known */
  private preBuild(n: FNode) {
    if (n.type === "instance" && this.defs.has(n.component) && !this.built.has(n.component)) this.build(n.component);
    for (const c of n.children ?? []) this.preBuild(c);
  }

  buildAll() { for (const n of this.order) this.build(n); return [...this.built.values()]; }
}
