// The compiler toolchain: the ui8kit/figma engine (pinned at ENGINE_REF) and the FigCraft CLI (pinned release).
// These are the only external tools of the build. See docs/engine.md.
import fs from "node:fs";
import path from "node:path";

export const ROOT = path.resolve(import.meta.dir, "..");
export const ENGINE_REPO = "github.com/ui8kit/figma";
export const ENGINE_REF = "6b22e973c0532b290474105be734adb18976b651";
export const FIGCRAFT_VERSION = "0.18.1";
export const FONT_DIRS = ["Inter", "IstokWeb", "JetBrainsMono"].map((f) => path.join(ROOT, "assets/fonts", f));

export function run(cmd: string[], opts: { cwd?: string; env?: Record<string, string> } = {}): string {
  const r = Bun.spawnSync(cmd, { cwd: opts.cwd, env: { ...process.env, ...opts.env }, stdout: "pipe", stderr: "pipe" });
  if (r.exitCode) throw new Error(cmd[0] + " failed:\n" + (r.stderr.toString() || r.stdout.toString()));
  return r.stdout.toString() + r.stderr.toString();
}

/** a checkout of the engine at ENGINE_REF: $UI8KIT_FIGMA_HOME, else .cache/ui8kit-figma (cloned; the repo is private,
 *  so the clone uses $UI8KIT_FIGMA_TOKEN when it is set) */
export function engineHome(): string {
  if (process.env.UI8KIT_FIGMA_HOME) return process.env.UI8KIT_FIGMA_HOME;
  const dir = path.join(ROOT, ".cache/ui8kit-figma");
  if (!fs.existsSync(path.join(dir, "engine/Cargo.toml"))) {
    const token = process.env.UI8KIT_FIGMA_TOKEN;
    const url = token ? "https://x-access-token:" + token + "@" + ENGINE_REPO + ".git" : "https://" + ENGINE_REPO + ".git";
    console.log("cloning " + ENGINE_REPO + "@" + ENGINE_REF.slice(0, 7) + " into .cache/ui8kit-figma");
    run(["git", "clone", "--quiet", "--filter=blob:none", url, dir]);
    run(["git", "-C", dir, "checkout", "--quiet", ENGINE_REF]);
    run(["git", "-C", dir, "remote", "set-url", "origin", "https://" + ENGINE_REPO + ".git"]); // never keep a token on disk
  }
  return dir;
}

export function engineBin(): string {
  if (process.env.UI8KIT_FIGMA_ENGINE) return process.env.UI8KIT_FIGMA_ENGINE;
  const home = engineHome();
  const bin = path.join(home, "engine/target/release/ui8figma-engine");
  if (!fs.existsSync(bin)) { console.log("building the engine (first time: a few minutes)"); run(["cargo", "build", "--release", "--quiet"], { cwd: path.join(home, "engine") }); }
  return bin;
}

/** the FigCraft CLI (preview, re-import check): $FIGCRAFT_CLI or tools/figcraft-cli (scripts/get-figcraft-cli.sh) */
export function figcraftCli(): string | null {
  for (const c of [process.env.FIGCRAFT_CLI, path.join(ROOT, "tools/figcraft-cli/bin/figcraft-cli")]) if (c && fs.existsSync(c)) return c;
  return null;
}
export const cliEnv = () => ({ XDG_DATA_HOME: path.join(ROOT, "assets"), FIGCRAFT_NO_SYSTEM_FONTS: "1" });

export function compile(spec: string, fig: string, native: string): string {
  return run([engineBin(), ...FONT_DIRS.flatMap((d) => ["--font-dir", d]), spec, fig, native]);
}
