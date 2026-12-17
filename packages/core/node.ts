// The node DSL: small builders for the engine's spec JSON (see docs/architecture.md, "Spec JSON").
// Every paint is a variable binding (a black placeholder colour plus "bind"), every gap and padding binds a
// space/N variable, every corner radius binds a radius-* variable. Raw colours cannot be expressed here.

export type FNode = Record<string, any>;
export type Paint = string | { token: string; alpha?: number };
export type Radius = "none" | "sm" | "md" | "lg" | "xl" | "full";
export type Shadow = "xs" | "sm" | "md" | "lg";
export type Size = number | "fill" | "hug";
export type Pad = number | [number, number] | [number, number, number, number];

export const PLACEHOLDER = "#000000";
export const SPACE_STEPS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32];
export const spaceVar = (px: number) => (px > 0 && px % 4 === 0 && SPACE_STEPS.includes(px / 4) ? "space/" + px / 4 : null);

const paint = (p: Paint) => (typeof p === "string" ? { token: p, alpha: 1 } : { token: p.token, alpha: p.alpha ?? 1 });

export interface FrameOpts {
  dir?: "h" | "v" | "none";
  gap?: number;
  pad?: Pad;
  w?: Size;
  h?: Size;
  main?: "min" | "center" | "max" | "space-between";
  cross?: "min" | "center" | "max" | "stretch";
  fill?: Paint;
  stroke?: Paint;
  strokeW?: number;
  sides?: [number, number, number, number];
  dashed?: boolean;
  radius?: Radius;
  effect?: string;
  opacity?: number;
  clip?: boolean;
  wrap?: boolean;
  crossGap?: number;
  ref?: string | string[];
  visible?: boolean;
  x?: number;
  y?: number;
  modes?: Array<{ collection: string; mode: string }>;
  minW?: number;
  maxW?: number;
}

function pads(p: Pad | undefined): [number, number, number, number] {
  if (p === undefined) return [0, 0, 0, 0];
  if (typeof p === "number") return [p, p, p, p];
  if (p.length === 2) return [p[0], p[1], p[0], p[1]];
  return p;
}

/** A frame. Auto layout unless dir = "none". */
export function F(name: string, o: FrameOpts = {}, children: FNode[] = []): FNode {
  const props: FNode = { clip: o.clip ?? false };
  const bind: FNode = {};
  if (o.dir !== "none") {
    props.layout = o.dir === "h" ? "horizontal" : "vertical";
    if (o.gap) { props.gap = o.gap; const v = spaceVar(o.gap); if (v) bind.gap = v; }
    if (o.crossGap) { props.crossGap = o.crossGap; const v = spaceVar(o.crossGap); if (v) bind.crossGap = v; }
    if (o.wrap) props.wrap = true;
    const p = pads(o.pad);
    if (p.some(Boolean)) {
      props.padding = p;
      ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"].forEach((k, i) => { const v = spaceVar(p[i]!); if (v) bind[k] = v; });
    }
    if (o.main) props.mainAlign = o.main;
    if (o.cross && o.cross !== "stretch") props.crossAlign = o.cross;
  }
  for (const [axis, v] of [["H", o.w], ["V", o.h]] as const) {
    const key = "sizing" + axis;
    if (typeof v === "number") { props[key] = "fixed"; props[axis === "H" ? "width" : "height"] = v; }
    else if (v === "fill") props[key] = "fill";
    else if (o.dir !== "none") props[key] = "hug";
  }
  if (o.dir === "none") { if (typeof o.w === "number") props.width = o.w; if (typeof o.h === "number") props.height = o.h; }
  if (o.minW) props.minWidth = o.minW;
  if (o.maxW) props.maxWidth = o.maxW;
  if (o.fill) { const f = paint(o.fill); props.fills = [{ type: "solid", color: PLACEHOLDER, opacity: f.alpha }]; bind["fills/0/color"] = f.token; }
  else props.fill = "none";
  if (o.stroke) {
    const s = paint(o.stroke);
    props.stroke = PLACEHOLDER; props.strokeWeight = o.strokeW ?? 1; props.strokeAlign = "inside";
    if (s.alpha < 1) props.strokeOpacity = s.alpha;
    if (o.sides) props.strokeSides = o.sides;
    if (o.dashed) props.dashes = [4, 4];
    bind.stroke = s.token;
    // a border never takes layout space (the Figma default), so sizes stay on the 8 px grid
    if (o.dir !== "none") props.strokesIncluded = false;
  }
  if (o.radius && o.radius !== "none") {
    if (o.radius === "full") props.cornerRadius = 9999;
    else { props.cornerRadius = 8; bind.cornerRadius = "radius-" + o.radius; }
  }
  if (o.opacity !== undefined && o.opacity < 1) props.opacity = o.opacity;
  if (o.visible === false) props.visible = false;
  const n: FNode = { type: "frame", name, props };
  if (Object.keys(bind).length) n.bind = bind;
  if (o.effect) n.styles = [o.effect];
  if (o.ref) n.ref = o.ref;
  if (o.modes) n.modes = o.modes;
  if (o.x !== undefined) n.x = o.x;
  if (o.y !== undefined) n.y = o.y;
  if (children.length) n.children = children;
  return n;
}

export type TextSize = "xs" | "sm" | "base" | "lg" | "xl" | "2xl" | "3xl" | "4xl";
export type Weight = "normal" | "medium" | "semibold" | "bold";
export const TEXT_SIZES: Record<TextSize, [number, number]> = {
  xs: [12, 16], sm: [14, 24], base: [16, 24], lg: [18, 24], xl: [20, 32], "2xl": [24, 32], "3xl": [30, 40], "4xl": [36, 48],
};
export const textStyle = (size: TextSize, weight: Weight = "normal", mono = false) => (mono ? "mono/" : "") + "text-" + size + "/" + weight;

export interface TextOpts {
  size?: TextSize;
  weight?: Weight;
  mono?: boolean;
  color?: Paint;
  w?: Size;
  align?: "left" | "center" | "right";
  ref?: string | string[];
  underline?: boolean;
  maxLines?: number;
  visible?: boolean;
}

/** A text layer with a text style and a bound fill. */
export function T(characters: string, name: string, o: TextOpts = {}): FNode {
  const c = paint(o.color ?? "foreground");
  const props: FNode = { fill: PLACEHOLDER, characters };
  if (c.alpha < 1) props.opacity = c.alpha;
  if (typeof o.w === "number") { props.width = o.w; props.sizingH = "fixed"; }
  else if (o.w === "fill") props.sizingH = "fill";
  if (o.align && o.align !== "left") props.textAlign = o.align;
  if (o.maxLines) props.maxLines = o.maxLines;
  if (o.visible === false) props.visible = false;
  const n: FNode = { type: "text", name, characters, props, styles: [textStyle(o.size ?? "sm", o.weight ?? "normal", o.mono)], bind: { fill: c.token } };
  if (o.underline) n.postStyle = { textDecoration: "underline" };
  if (o.ref) n.ref = o.ref;
  return n;
}

export interface InstOpts {
  variant?: Record<string, string>;
  props?: Record<string, string | boolean>;
  name?: string;
  w?: Size;
  h?: Size;
  ref?: string | string[];
  visible?: boolean;
  overrides?: FNode[];
}

export const variantName = (v: Record<string, string>) => Object.entries(v).map(([k, x]) => k + "=" + x).join(", ");

/** An instance of a component (set). Variant values that are not given take the set's defaults (see kit.ts). */
export function I(component: string, o: InstOpts = {}): FNode {
  const n: FNode = { type: "instance", component, name: o.name ?? component.split("/").pop() };
  if (o.variant && Object.keys(o.variant).length) n.variant = o.variant; // resolved to a full name by the kit
  if (o.props && Object.keys(o.props).length) n.properties = o.props;
  const props: FNode = {};
  if (typeof o.w === "number") { props.width = o.w; props.sizingH = "fixed"; } else if (o.w === "fill") props.sizingH = "fill";
  if (typeof o.h === "number") { props.height = o.h; props.sizingV = "fixed"; } else if (o.h === "fill") props.sizingV = "fill";
  if (o.visible === false) props.visible = false;
  if (Object.keys(props).length) n.props = props;
  if (o.ref) n.ref = o.ref;
  if (o.overrides) n.overrides = o.overrides;
  return n;
}

/** Glyph instance: an Icon/<Name> foundation component with its stroke bound to a token. */
export function G(icon: string, size = 16, color: Paint = "foreground", ref?: string | string[]): FNode {
  const c = paint(color);
  const n: FNode = {
    type: "instance", component: "Icon/" + icon, name: "icon",
    props: { width: size, height: size },
    overrides: [{ name: "glyph", props: { strokeWeight: Math.round((2 * size) / 24 * 1000) / 1000 }, bind: { stroke: c.token } }],
  };
  if (ref) n.ref = ref;
  return n;
}

/** A fixed-size empty frame (spacer or shape). */
export const Box = (name: string, w: Size, h: Size, o: FrameOpts = {}) => F(name, { dir: "h", w, h, ...o });
