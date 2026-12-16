// shadcn recipe classes -> node options, by the UI8Kit rules (github.com/ui8kit/contract, rule 03):
//   - spacing and sizes on the 8px grid; 4px steps only inside controls (scope "control"); no half steps,
//     no arbitrary [..] values: those are snapped and reported as derivations;
//   - colours only through tokens: bg-<token>[/alpha], text-<token>, border-<token>; text-white -> a foreground token;
//   - states: hover:, focus-visible:, disabled:, aria-invalid: and (derived) pressed are applied when a state is drawn;
//   - dark: classes are dropped: the Dark mode of the Theme collection swaps the token values instead.
import type { FrameOpts, Paint, Radius, TextSize, Weight } from "../../core/node";

export type Scope = "control" | "layout";
export type State = "default" | "hover" | "focus" | "pressed" | "disabled" | "invalid";
export interface Resolved { frame: FrameOpts; text: { size?: TextSize; weight?: Weight; color?: Paint; underline?: boolean }; icon?: number; notes: string[] }

const TOKEN_ALIAS: Record<string, string> = { white: "destructive-foreground", black: "foreground" };
const SIZES = ["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl"];

/** a Tailwind spacing step -> px on the scope's grid */
export function snap(step: number, scope: Scope, cls: string, notes: string[]): number {
  const px = step * 4;
  const grid = scope === "control" ? 4 : 8;
  if (px % grid === 0) return px;
  const v = Math.max(grid, Math.round(px / grid) * grid);
  notes.push(cls + " (" + px + "px) -> " + v + "px: " + (scope === "control" ? "half step" : "4px step outside a control") + ", snapped to the " + grid + "px grid");
  return v;
}

function paint(v: string): Paint {
  const [t, a] = v.split("/");
  const token = TOKEN_ALIAS[t!] ?? t!;
  return a ? { token, alpha: Number(a) / 100 } : token;
}

const STATE_PREFIX: Record<State, string[]> = {
  default: [], hover: ["hover"], pressed: ["hover", "active"], focus: ["focus-visible"], disabled: ["disabled"], invalid: ["aria-invalid"],
};

/** resolve a class string at a state */
export function tw(classes: string, scope: Scope, state: State = "default"): Resolved {
  const notes: string[] = [];
  const f: FrameOpts = {};
  const text: Resolved["text"] = {};
  let icon: number | undefined;
  const pad = [0, 0, 0, 0];
  const active = new Set([...STATE_PREFIX[state], "sm", "md"]); // the kit is drawn at desktop width
  for (const raw of classes.split(/\s+/).filter(Boolean)) {
    let c = raw;
    if (c.startsWith("dark:")) continue;
    const pre = c.includes(":") && !c.startsWith("[") ? c.slice(0, c.lastIndexOf(":")) : "";
    if (pre) {
      if (pre.split(":").some((p) => !active.has(p))) continue;
      c = c.slice(pre.length + 1);
    }
    if (c.startsWith("[&_svg")) { const m = /size-(\d+)/.exec(c); if (m && !c.includes("not(")) icon = Number(m[1]) * 4; else if (m) icon ??= Number(m[1]) * 4; continue; }
    if (c.startsWith("has-[") || c.startsWith("[")) continue;
    let m: RegExpExecArray | null;
    if (c === "flex" || c === "inline-flex") f.dir ??= "h";
    else if (c === "flex-col") f.dir = "v";
    else if (c === "flex-row") f.dir = "h";
    else if (c === "items-center") f.cross = "center";
    else if (c === "items-start") f.cross = "min";
    else if (c === "justify-center") f.main = "center";
    else if (c === "justify-between") f.main = "space-between";
    else if ((m = /^gap-([\d.]+)$/.exec(c))) f.gap = snap(Number(m[1]), scope, c, notes);
    else if ((m = /^(p|px|py|pt|pr|pb|pl)-([\d.]+)$/.exec(c))) {
      const v = snap(Number(m[2]), scope, c, notes);
      const idx = { p: [0, 1, 2, 3], px: [1, 3], py: [0, 2], pt: [0], pr: [1], pb: [2], pl: [3] }[m[1] as "p"]!;
      for (const i of idx) pad[i] = v;
    }
    else if ((m = /^(h|w|size)-([\d.]+)$/.exec(c))) {
      const v = snap(Number(m[2]), scope, c, notes);
      if (m[1] !== "w") f.h = v;
      if (m[1] !== "h") f.w = v;
    }
    else if (c === "w-full") f.w = "fill";
    else if ((m = /^rounded(?:-(sm|md|lg|xl|full|none))?$/.exec(c))) f.radius = (m[1] ?? "lg") as Radius;
    else if (c === "border") { f.stroke ??= "border"; f.strokeW = 1; }
    else if ((m = /^border-([a-z-]+(?:\/\d+)?)$/.exec(c))) { if (m[1] === "transparent") f.stroke = undefined; else if (m[1] !== "b" && m[1] !== "t") f.stroke = paint(m[1]!); else f.sides = m[1] === "b" ? [0, 0, 1, 0] : [1, 0, 0, 0], (f.stroke ??= "border"); }
    else if (c === "bg-transparent") f.fill = undefined;
    else if ((m = /^bg-([a-z0-9-]+(?:\/\d+)?)$/.exec(c))) f.fill = paint(m[1]!);
    else if ((m = /^text-([a-z0-9]+)$/.exec(c)) && SIZES.includes(m[1]!)) text.size = m[1] as TextSize;
    else if ((m = /^text-([a-z-]+(?:\/\d+)?)$/.exec(c)) && !["left", "center", "right"].includes(m[1]!)) { text.color = paint(m[1]!); if (m[1] === "white") notes.push("text-white -> destructive-foreground (tokens only)"); }
    else if ((m = /^font-(normal|medium|semibold|bold)$/.exec(c))) text.weight = m[1] as Weight;
    else if ((m = /^shadow-(xs|sm|md|lg)$/.exec(c))) f.effect = "shadow-" + m[1];
    else if (c === "shadow") f.effect = "shadow-sm";
    else if (c === "underline") text.underline = true;
    else if ((m = /^opacity-(\d+)$/.exec(c))) f.opacity = Number(m[1]) / 100;
    else if (c === "border-ring") f.stroke = "ring";
    else if (/^ring-\[3px\]$|^ring-3$/.test(c)) f.effect = state === "invalid" ? "ring/invalid" : "ring/focus";
    else if (/^ring-(ring|destructive)\/\d+$/.test(c)) { /* the ring colour is the ring/* effect style */ }
    // behaviour-only utilities: no visual meaning in a static frame
    else if (/^(shrink-0|whitespace-nowrap|transition|transition-all|transition-\[.*\]|outline-none|pointer-events-none|select-none|cursor-.*|min-w-0|relative|overflow-hidden|aspect-square|grid|inline-block|underline-offset-4|leading-none|peer|file:.*|placeholder:.*|selection:.*|md:text-sm|outline-hidden|field-sizing-content|duration-\d+|tracking-tight|truncate)$/.test(c)) {}
    else notes.push("unmapped " + raw);
  }
  if (pad.some(Boolean)) f.pad = pad as [number, number, number, number];
  return { frame: f, text, icon, notes };
}
