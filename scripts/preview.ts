#!/usr/bin/env bun
// bun run preview [app ...] [--scale 0.5]
// Re-imports figma/<app>.fig with the FigCraft CLI and renders it: one PNG per page (the whole page) and one per
// top-level frame or component set, into export/<app>/preview/. Key pages are copied to figma/previews/<app>/.
import fs from "node:fs";
import path from "node:path";
import { ROOT, cliEnv, figcraftCli, run } from "./engine";
import { apps } from "./build";

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function preview(id: string, scale = "0.5") {
  const cli = figcraftCli();
  if (!cli) throw new Error("figcraft-cli not found: run scripts/get-figcraft-cli.sh or set FIGCRAFT_CLI");
  const fig = path.join(ROOT, "figma", id + ".fig");
  const spec = JSON.parse(fs.readFileSync(path.join(ROOT, "export", id, id + ".json"), "utf8")) as { pages: Array<{ name: string }> };
  const out = path.join(ROOT, "export", id, "preview");
  fs.rmSync(out, { recursive: true, force: true });
  const pages: Record<string, string> = {};
  for (const p of spec.pages) {
    const dir = path.join(out, slug(p.name));
    run([cli, "export", fig, "--page", p.name, "--scale", scale, "-o", dir], { env: cliEnv() });
    const page = path.join(out, slug(p.name) + ".png");
    run([cli, "render", fig, "--page", p.name, "--scale", String(Math.min(Number(scale), 0.25)), "-o", page], { env: cliEnv() });
    pages[p.name] = page;
    console.log(id + " / " + p.name + ": " + fs.readdirSync(dir).length + " png");
  }
  const keep = path.join(ROOT, "figma/previews", id);
  fs.rmSync(keep, { recursive: true, force: true });
  fs.mkdirSync(keep, { recursive: true });
  for (const [name, file] of Object.entries(pages)) fs.copyFileSync(file, path.join(keep, slug(name) + ".png"));
  return out;
}

if (import.meta.main) {
  const ids = process.argv.slice(2).filter((a) => !a.startsWith("--") && a !== arg("--scale"));
  for (const id of ids.length ? ids : apps()) preview(id, arg("--scale") ?? "0.5");
}
