// Iconography: Lucide glyphs (sources/lucide, lucide-static, ISC) as foundation components Icon/<Name>.
// The glyph's stroke binds "foreground"; instances rebind it (G() in core/node.ts).
import fs from "node:fs";
import path from "node:path";
import type { ComponentDef } from "../core/kit";

export const pascal = (s: string) => s.split("-").map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("");

export function svgPath(svg: string): string {
  const d: string[] = [];
  for (const m of svg.matchAll(/<(path|circle|line|rect|polyline|polygon)\s+([^>]*?)\/?>/g)) {
    const tag = m[1]!;
    const a = Object.fromEntries([...m[2]!.matchAll(/([\w-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]]));
    if (tag === "path") {
      // each <path> starts afresh: a leading relative m is absolute
      d.push(a.d!.replace(/^\s*m(?=\s*-?[\d.]+[\s,]*-?[\d.]+\s*$)/, "M").replace(/^\s*m\s*(-?[\d.]+)[\s,]*(-?[\d.]+)\s*(?=[-\d.])/, "M$1 $2l").replace(/^\s*m/, "M"));
    } else if (tag === "line") d.push("M" + a.x1 + " " + a.y1 + "L" + a.x2 + " " + a.y2);
    else if (tag === "polyline" || tag === "polygon") {
      const n = a.points!.replace(/,/g, " ").trim().split(/\s+/);
      const pts: string[] = [];
      for (let i = 0; i < n.length; i += 2) pts.push(n[i] + " " + n[i + 1]);
      d.push("M" + pts.join("L") + (tag === "polygon" ? "Z" : ""));
    } else if (tag === "rect") {
      const [x, y, w, h] = ["x", "y", "width", "height"].map((k) => parseFloat(a[k] ?? "0"));
      const r = parseFloat(a.rx ?? "0");
      const g = (v: number) => String(Math.round(v * 1000) / 1000);
      d.push("M" + g(x! + r) + " " + g(y!) + "h" + g(w! - 2 * r) + "a" + g(r) + " " + g(r) + " 0 0 1 " + g(r) + " " + g(r) + "v" + g(h! - 2 * r) + "a" + g(r) + " " + g(r) + " 0 0 1 " + g(-r) + " " + g(r) +
        "h" + g(-(w! - 2 * r)) + "a" + g(r) + " " + g(r) + " 0 0 1 " + g(-r) + " " + g(-r) + "v" + g(-(h! - 2 * r)) + "a" + g(r) + " " + g(r) + " 0 0 1 " + g(r) + " " + g(-r) + "z");
    } else {
      const cx = parseFloat(a.cx!), cy = parseFloat(a.cy!), r = parseFloat(a.r!);
      d.push("M" + (cx - r) + " " + cy + "a" + r + " " + r + " 0 1 0 " + 2 * r + " 0a" + r + " " + r + " 0 1 0 " + -2 * r + " 0");
    }
  }
  return d.join(" ");
}

export function lucideVersion(root: string): string {
  const any = fs.readdirSync(path.join(root, "sources/lucide")).find((f) => f.endsWith(".svg"))!;
  return /lucide-static v([\d.]+)/.exec(fs.readFileSync(path.join(root, "sources/lucide", any), "utf8"))?.[1] ?? "?";
}

export function iconDefs(root: string): ComponentDef[] {
  const dir = path.join(root, "sources/lucide");
  const v = lucideVersion(root);
  return fs.readdirSync(dir).filter((f) => f.endsWith(".svg")).sort().map((f) => {
    const id = f.replace(/\.svg$/, "");
    const d = svgPath(fs.readFileSync(path.join(dir, f), "utf8"));
    return {
      name: "Icon/" + pascal(id), level: "foundation", group: "Iconography", description: "Lucide " + id + " (lucide-static " + v + ", ISC)",
      build: () => ({ type: "frame", width: 24, height: 24, props: { fill: "none", clip: false }, children: [
        { type: "vector", name: "glyph", path: d, x: 0, y: 0, props: { fill: "none", strokeWeight: 2, strokeCap: "round", strokeJoin: "round", constraints: { horizontal: "scale", vertical: "scale" } }, bind: { stroke: "foreground" } }] }),
    } satisfies ComponentDef;
  });
}
