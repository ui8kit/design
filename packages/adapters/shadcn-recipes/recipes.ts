// Reads the vendored shadcn/ui registry sources (sources/shadcn/new-york-v4/*.tsx) and returns their class
// strings: cva() recipes (base + variants) and the className of each data-slot part. Nothing is retyped by hand,
// so updating sources/shadcn updates the look (see docs/adding-a-component.md).
import fs from "node:fs";
import path from "node:path";

export interface Cva { base: string; variants: Record<string, Record<string, string>>; defaults: Record<string, string> }
export interface Recipe { file: string; slots: Record<string, string>; cva: Record<string, Cva> }

function balanced(src: string, open: number): string {
  let depth = 0, i = open, q: string | null = null;
  for (; i < src.length; i++) {
    const ch = src[i]!;
    if (q) { if (ch === "\\") i++; else if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'" || ch === "\x60") q = ch;
    else if (ch === "(") depth++;
    else if (ch === ")") { depth--; if (depth === 0) return src.slice(open + 1, i); }
  }
  throw new Error("unbalanced");
}

export function readRecipe(file: string): Recipe {
  const src = fs.readFileSync(file, "utf8");
  const cva: Record<string, Cva> = {};
  for (const m of src.matchAll(/const (\w+) = cva\(/g)) {
    const args = balanced(src, m.index! + m[0].length - 1);
    const [base, cfg] = new Function("return [" + args + "]")() as [string, { variants?: Cva["variants"]; defaultVariants?: Record<string, string> }];
    cva[m[1]!] = { base, variants: cfg?.variants ?? {}, defaults: cfg?.defaultVariants ?? {} };
  }
  const slots: Record<string, string> = {};
  const fns = [...src.matchAll(/function (\w+)\(/g)].map((m) => m.index!);
  fns.forEach((start, i) => {
    const body = src.slice(start, fns[i + 1] ?? src.length);
    for (const s of body.matchAll(/data-slot="([\w-]+)"[\s\S]*?className=\{cn\(\s*("([^"]*)"|\w+\()/g)) {
      if (s[3] !== undefined && !slots[s[1]!]) slots[s[1]!] = s[3]!;
    }
  });
  return { file: path.basename(file), slots, cva };
}

export function loadRecipes(root: string): Record<string, Recipe> {
  const dir = path.join(root, "sources/shadcn/new-york-v4");
  return Object.fromEntries(fs.readdirSync(dir).filter((f) => f.endsWith(".tsx")).sort().map((f) => [f.replace(/\.tsx$/, ""), readRecipe(path.join(dir, f))]));
}

/** classes of a cva recipe for a variant pick */
export function cvaClasses(c: Cva, pick: Record<string, string>): string {
  const parts = [c.base];
  for (const [axis, values] of Object.entries(c.variants)) { const v = pick[axis] ?? c.defaults[axis]; if (v && values[v]) parts.push(values[v]!); }
  return parts.join(" ");
}
