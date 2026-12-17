#!/usr/bin/env bun
// bun run check [app ...] [--quick]
// Gates: atomic levels, token bindings, the 8 + 4 grid, no Cyrillic, spec determinism; without --quick also:
// byte-identical engine rebuild equal to the committed figma/<app>.fig, a clean FigCraft re-import and the
// measured 8 + 4 check (GRID005) on the sizes FigCraft lays out.
// --quick needs no engine (CI without access to the engine runs it on the committed files).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { buildFile } from "../packages/file";
import { atomic, cyrillicFiles, cyrillicSpec, grid, measured, tokens, type Finding } from "../packages/checks";
import { ROOT, cliEnv, compile, figcraftCli, run } from "./engine";
import { apps, loadApp } from "./build";

const quick = process.argv.includes("--quick");
const ids = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const sha = (f: string) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
let failed = false;
const report = (name: string, f: Finding[], ok: string) => {
  if (f.length) { failed = true; console.log("FAIL " + name + ": " + f.length); for (const x of f.slice(0, 25)) console.log("  " + x.rule + " " + x.where + ": " + x.message); }
  else console.log("ok   " + name + ": " + ok);
};

report("cyrillic (repository)", cyrillicFiles(ROOT), "no Cyrillic in text files");
for (const id of ids.length ? ids : apps()) {
  const app = await loadApp(id);
  const a = buildFile(ROOT, app), b = buildFile(ROOT, app);
  const specA = JSON.stringify(a.spec), specB = JSON.stringify(b.spec);
  const comps = [...a.kit.built.values()];
  report(id + " atomic", atomic(a.kit, a.screens), comps.length + " component sets, " + a.screens.length + " screens");
  report(id + " tokens", tokens(a.spec), "every paint and radius is bound");
  report(id + " grid 8+4", grid(a.kit, a.screens), "padding, gaps and sizes on the grid, bound to space/N");
  report(id + " cyrillic (file)", cyrillicSpec(a.spec, id), "layer names and texts are English");
  report(id + " spec determinism", specA === specB ? [] : [{ rule: "DET001", where: id, message: "two spec builds differ" }], "two builds give the same spec (" + specA.length + " B)");
  const committed = path.join(ROOT, "figma", id + ".fig");
  const manifestPath = path.join(ROOT, "figma", id + ".manifest.json");
  if (!fs.existsSync(committed) || !fs.existsSync(manifestPath)) { report(id + " committed file", [{ rule: "FIG001", where: id, message: "figma/" + id + ".fig or its manifest is missing" }], ""); continue; }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const specSha = createHash("sha256").update(specA).digest("hex");
  report(id + " manifest", manifest.sha256 === sha(committed) && manifest.specSha256 === specSha ? [] : [{ rule: "FIG002", where: id, message: "figma/" + id + ".fig or the sources changed since the last build: run bun run build " + id }], "the committed .fig matches the sources");
  if (quick) continue;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ui8kit-design-"));
  const sp = path.join(tmp, id + ".json");
  fs.writeFileSync(sp, specA);
  compile(sp, path.join(tmp, "1.fig"), path.join(tmp, "1.figcraft"));
  compile(sp, path.join(tmp, "2.fig"), path.join(tmp, "2.figcraft"));
  const same = sha(path.join(tmp, "1.fig")) === sha(path.join(tmp, "2.fig")) && sha(path.join(tmp, "1.figcraft")) === sha(path.join(tmp, "2.figcraft"));
  report(id + " rebuild", same && sha(path.join(tmp, "1.fig")) === sha(committed) ? [] : [{ rule: "DET002", where: id, message: same ? "the rebuild differs from figma/" + id + ".fig" : "two engine runs differ" }], "byte-identical (" + fs.statSync(committed).size + " B)");
  const cli = figcraftCli();
  if (!cli) { console.log("skip " + id + " re-import: figcraft-cli not found"); continue; }
  const info = run([cli, "info", committed], { env: cliEnv() });
  const bad = info.split("\n").filter((l) => /not imported|warning|unsupported|skipped/i.test(l));
  const pages = (info.match(/^page /gm) ?? []).length;
  report(id + " re-import", bad.map((l) => ({ rule: "FIG003", where: id, message: l.trim() })), "FigCraft reads " + pages + " pages: " + info.split("\n")[0]!.replace(/^.*?\(/, "("));
  const doc = path.join(tmp, id + ".measure.json");
  run([cli, "convert", committed, doc], { env: cliEnv() });
  report(id + " measured 8+4", measured(JSON.parse(fs.readFileSync(doc, "utf8")), id), "every component height and screen block is on the grid as FigCraft lays it out");
  fs.rmSync(tmp, { recursive: true, force: true });
}
if (failed) { console.log("\nchecks failed"); process.exit(1); }
console.log("\nall checks passed");
