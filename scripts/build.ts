#!/usr/bin/env bun
// bun run build [app ...] [--spec-only]
// apps/<app>/app.ts -> export/<app>/<app>.json (spec) -> engine -> export/<app>/<app>.fig + .figcraft
// -> figma/<app>.fig + figma/<app>.manifest.json (committed). Default: every app in apps/.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { buildFile, type AppDef } from "../packages/file";
import { ROOT, ENGINE_REF, FIGCRAFT_VERSION, compile } from "./engine";

export const apps = () => fs.readdirSync(path.join(ROOT, "apps")).filter((d) => fs.existsSync(path.join(ROOT, "apps", d, "app.ts"))).sort();
export async function loadApp(id: string): Promise<AppDef> { return (await import(path.join(ROOT, "apps", id, "app.ts"))).default as AppDef; }

export async function buildApp(id: string, opts: { specOnly?: boolean; outDir?: string; publish?: boolean } = {}) {
  const app = await loadApp(id);
  const res = buildFile(ROOT, app);
  const out = opts.outDir ?? path.join(ROOT, "export", id);
  fs.mkdirSync(out, { recursive: true });
  const spec = path.join(out, id + ".json");
  const specText = JSON.stringify(res.spec);
  fs.writeFileSync(spec, specText);
  if (opts.specOnly) return { res, spec };
  const fig = path.join(out, id + ".fig"), native = path.join(out, id + ".figcraft");
  const log = compile(spec, fig, native);
  const manifest = { ...res.manifest, engine: { repo: "github.com/ui8kit/figma", ref: ENGINE_REF, figcraft: FIGCRAFT_VERSION }, bytes: fs.statSync(fig).size,
    sha256: createHash("sha256").update(fs.readFileSync(fig)).digest("hex"), specSha256: createHash("sha256").update(specText).digest("hex") };
  if (opts.publish !== false) {
    fs.mkdirSync(path.join(ROOT, "figma"), { recursive: true });
    fs.copyFileSync(fig, path.join(ROOT, "figma", id + ".fig"));
    fs.writeFileSync(path.join(ROOT, "figma", id + ".manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  }
  const warn = log.split("\n").filter((l) => /warn|error/i.test(l));
  return { res, spec, fig, native, log, warn };
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const ids = args.filter((a) => !a.startsWith("--"));
  for (const id of ids.length ? ids : apps()) {
    const t = performance.now();
    const r = await buildApp(id, { specOnly: args.includes("--spec-only") });
    console.log(id + ": " + (r.fig ? path.relative(ROOT, r.fig) + " " + fs.statSync(r.fig).size + " B" : "spec only") + " in " + Math.round(performance.now() - t) + " ms");
    for (const w of (r as any).warn ?? []) console.warn("  " + w);
  }
}
