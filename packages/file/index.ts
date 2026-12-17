// Assembles one Figma file (the spec JSON the engine compiles) from the shared packages and an app definition.
// Every app file carries the full kit (foundations to templates) with the same component names, then the app's
// own screens. Pages: Cover, Read Me, Changelog, Foundations, Primitives, Components, Patterns, Templates, Screens,
// Themes.
import path from "node:path";
import { Kit, LEVEL_TITLE, type Built, type ComponentDef, type Example, type Level } from "../core/kit";
import { F, I, T, TEXT_SIZES, type FNode, type TextSize } from "../core/node";
import { toHex8 } from "../core/color";
import { loadSkins, TOKENS, type Skin } from "../foundations/skins";
import { collections, DERIVED, RADIUS_SCALE } from "../foundations/variables";
import { styles, WEIGHTS } from "../foundations/styles";
import { iconDefs, lucideVersion } from "../foundations/icons";
import { loadRecipes } from "../adapters/shadcn-recipes/recipes";
import { tw } from "../adapters/shadcn-recipes/tw";
import { Codegen } from "../adapters/codegen-reader";
import { primitives } from "../primitives";
import { components } from "../components";
import { patterns } from "../patterns";
import { templates } from "../templates";
import { appTemplates } from "../templates/apps";
import { appComponents } from "../components/apps";
import { appPatterns } from "../patterns/apps";
import { cabinetComponents } from "../components/cabinet";
import { cabinetPatterns } from "../patterns/cabinet";
import { cabinetTemplates } from "../templates/cabinet";
import type { ScreenDef } from "../screens";
import { CHANGELOG, KIT_VERSION } from "./meta";

export interface AppDef {
  id: string;            // apps/<id>, figma/<id>.fig
  title: string;
  description: string;
  screens: ScreenDef[];
  /** the screen shown on the Themes page in every skin and mode */
  themes: { screen: string; viewport: "desktop" | "mobile" };
}

export interface BuildResult { spec: FNode; manifest: FNode; kit: Kit; screens: Array<{ name: string; node: FNode }>; derivations: string[] }

const MUTED = "muted-foreground";
const H = (t: string, size: TextSize = "2xl", w: number | "fill" = "fill") => T(t, "title", { size, weight: "semibold", w });
const P = (t: string, w: number | "fill" = "fill", color = MUTED, size: TextSize = "sm") => T(t, "text", { size, color, w });
const card = (name: string, w: number, children: FNode[], gap = 16) => F(name, { dir: "v", w, pad: 32, gap, fill: "background", stroke: "border", radius: "xl" }, children);
const modes = (skin: string, theme: string) => [{ collection: "Skin", mode: skin }, { collection: "Theme", mode: theme }];

export function createKit(root: string): { kit: Kit; skins: Skin[]; codegen: Codegen } {
  const skins = loadSkins(root);
  const codegen = new Codegen(root);
  const recipes = loadRecipes(root);
  const kit = new Kit();
  kit.add(...iconDefs(root), ...primitives({ recipes, codegen }), ...components(), ...appComponents(), ...cabinetComponents(), ...patterns(), ...appPatterns(), ...cabinetPatterns(), ...templates(), ...appTemplates(), ...cabinetTemplates());
  return { kit, skins, codegen };
}

/** codegen showcase props -> a variant of the primitive (only the axes it has) */
function exampleVariant(def: ComponentDef, props: Record<string, unknown>): Record<string, string> {
  const v: Record<string, string> = {};
  const has = (axis: string, val: string) => def.axes?.some((a) => a.name === axis && a.values.includes(val));
  if (props.Disabled === true && has("State", "Disabled")) v.State = "Disabled";
  else if (props.AriaInvalid === "true" && has("State", "Invalid")) v.State = "Invalid";
  else if (props.Pressed === true && has("State", "Pressed")) v.State = "Pressed";
  if (typeof props.Checked === "boolean" && has("Checked", String(props.Checked))) v.Checked = String(props.Checked);
  if (typeof props.Open === "boolean" && has("Open", String(props.Open))) v.Open = String(props.Open);
  for (const k of ["Orientation", "Size", "Tag"]) if (typeof props[k] === "string" && has(k, props[k] as string)) v[k] = props[k] as string;
  if (typeof props.Value === "string" && has("Content", "Value")) v.Content = "Value";
  return v;
}

function docFrame(b: Built, levelOf: (n: string) => Level | undefined): FNode {
  const d = b.def;
  const kids: FNode[] = [
    T(LEVEL_TITLE[d.level] + " / " + d.group, "eyebrow", { size: "xs", weight: "medium", color: MUTED }),
    H(d.name), P(d.description.replace(/\x60/g, "")),
  ];
  const kv = (k: string, v: string) => F(k, { dir: "h", w: "fill", gap: 16 }, [T(k, "key", { size: "xs", weight: "semibold", w: 120 }), T(v, "value", { size: "xs", color: MUTED, w: "fill" })]);
  kids.push(kv("Source", d.source ?? "kit"));
  if (d.axes?.length) kids.push(kv("Variants", b.variants.length + ": " + d.axes.map((a) => a.name + " (" + a.values.join(", ") + ")").join("; ")));
  if (d.properties?.length) kids.push(kv("Properties", d.properties.map((p) => p.name + " (" + (p.type === "instanceSwap" ? "instance swap" : p.type) + ")").join(", ")));
  const uses = [...b.refs].filter((r) => !r.startsWith("Icon/"));
  if (uses.length) kids.push(kv("Uses", uses.map((u) => u + " (" + LEVEL_TITLE[levelOf(u)!] + ")").join(", ")));
  if (d.anatomy?.length) kids.push(F("anatomy", { dir: "v", w: "fill", gap: 8 }, [T("Anatomy", "h", { size: "sm", weight: "semibold" }), ...d.anatomy.map((a, i) => P(i + 1 + ". " + a, "fill", MUTED, "xs"))]));
  if (d.propsTable?.length) {
    const row = (c: string[], head = false) => F("row", { dir: "h", w: "fill", gap: 16, pad: [8, 0], stroke: "border", sides: [0, 0, 1, 0] }, [
      T(c[0]!, "prop", { size: "xs", weight: head ? "semibold" : "medium", w: 120, mono: !head }),
      T(c[1]!, "type", { size: "xs", weight: head ? "semibold" : "normal", color: head ? "foreground" : MUTED, w: 168 }),
      T(c[2]!, "figma", { size: "xs", weight: head ? "semibold" : "normal", color: head ? "foreground" : MUTED, w: "fill" }),
    ]);
    kids.push(F("props table", { dir: "v", w: "fill" }, [T("Props (ui8kit/codegen)", "h", { size: "sm", weight: "semibold" }), row(["Prop", "Type", "In Figma"], true), ...d.propsTable.map((p) => row([p.name, p.type.length > 60 ? p.type.slice(0, 57) + "...)" : p.type, p.figma]))]));
  }
  const examples: Example[] = (d.examples ?? []).slice(0, 8);
  if (examples.length) {
    kids.push(T("Examples" + (d.level === "primitive" ? " (codegen showcase)" : ""), "h", { size: "sm", weight: "semibold" }));
    kids.push(F("examples", { dir: "h", w: "fill", wrap: true, gap: 16, crossGap: 16 }, examples.map((e) => {
      const variant = e.variant ?? (d.level === "primitive" ? exampleVariant(d, e.props ?? {}) : {});
      const shown = d.level === "primitive" ? Object.entries(e.props ?? {}).filter(([, v]) => typeof v !== "object").map(([k, v]) => k + "=" + JSON.stringify(v)).join(" ") : "";
      const instProps = d.level === "primitive" ? {} : (e.props ?? {}) as Record<string, string | boolean>;
      return F("example " + e.name, { dir: "v", w: 272, gap: 8, pad: 16, stroke: "border", radius: "lg" }, [
        I(d.name, { variant, props: instProps, name: d.name }),
        T(e.name, "name", { size: "xs", weight: "semibold", w: "fill" }),
        ...(shown ? [T(shown.slice(0, 120), "props", { size: "xs", mono: true, color: MUTED, w: "fill" })] : []),
      ]);
    })));
  }
  if (d.derived?.length) kids.push(F("derived", { dir: "v", w: "fill", gap: 8 }, [T("Derived from shadcn", "h", { size: "sm", weight: "semibold" }), ...d.derived.map((x) => P("- " + x, "fill", MUTED, "xs"))]));
  return card(d.name + " / Docs", 640, kids);
}

/** a page of component sets: each with its doc frame on the left */
function componentPage(name: string, title: string, intro: string, items: Built[], kit: Kit, estimate: (n: FNode) => { w: number; h: number }) {
  const frames: FNode[] = [];
  const comps: FNode[] = [];
  const header = F(name + " / Header", { dir: "v", w: 1280, gap: 8, x: 0, y: 0 }, [T(title, "title", { size: "4xl", weight: "bold" }), P(intro, 1000, MUTED, "base")]);
  frames.push(header);
  let y = 200;
  let group = "";
  const groups = [...new Set(items.map((b) => b.def.group))];
  items = groups.flatMap((g) => items.filter((b) => b.def.group === g));
  for (const b of items) {
    if (b.def.group !== group) {
      group = b.def.group;
      frames.push({ ...T(group, "Section / " + group, { size: "3xl", weight: "semibold" }), x: 0, y });
      y += 80;
    }
    const doc = docFrame(b, (n) => kit.levelOf(n));
    doc.x = 0; doc.y = y;
    frames.push(doc);
    const spec = structuredClone(b.spec);
    if (spec.setProps) { spec.setProps.x = 720; spec.setProps.y = y; } else { spec.node.x = 720; spec.node.y = y; }
    comps.push(spec);
    y += Math.max(estimate(doc).h, b.size.h) + 160;
  }
  return { name, frames, components: comps };
}

export function buildFile(root: string, app: AppDef): BuildResult {
  const { kit, skins, codegen } = createKit(root);
  const built = kit.buildAll();
  const est = (n: FNode) => estimateNode(n, kit);
  const byLevel = (l: Level) => built.filter((b) => b.def.level === l);
  const derivations: string[] = [];
  for (const b of built) for (const x of b.def.derived ?? []) derivations.push(b.def.name + ": " + x);

  // ---- Cover, Read Me, Changelog ----------------------------------------------------------------------
  const first = skins[0]!;
  const cover = F("Cover", { dir: "v", w: 1600, h: 960, pad: 96, gap: 32, fill: "background", main: "center", modes: modes(first.name, "Light"), x: 0, y: 0 }, [
    T("UI8Kit Design", "eyebrow", { size: "lg", weight: "semibold", color: "primary" }),
    T(app.title, "title", { size: "4xl", weight: "bold", w: 1200 }),
    T(app.description, "subtitle", { size: "xl", color: MUTED, w: 1000 }),
    F("sample", { dir: "h", gap: 16, cross: "center" }, [
      I("Button", { variant: { Variant: "default", Size: "lg", State: "Default" }, props: { Label: "Get started" } }),
      I("Button", { variant: { Variant: "outline", Size: "lg", State: "Default" }, props: { Label: "Read the docs" } }),
      I("Badge", { variant: { Variant: "secondary" }, props: { Label: "v" + KIT_VERSION } }),
    ]),
    T("Kit " + KIT_VERSION + "  /  skins: " + skins.map((s) => s.name).join(", ") + "  /  modes: Light, Dark  /  github.com/ui8kit/design", "meta", { size: "sm", color: MUTED }),
  ]);
  const readme = card("Read Me", 1040, [
    H("Read me", "3xl"),
    P("This file is generated from code in github.com/ui8kit/design. Do not edit it by hand: change the packages and rebuild. Each rebuild replaces the whole file, so delete the previously imported copy in Figma before importing a new one.", "fill", "foreground", "base"),
    H("How to use it", "xl"),
    P("1. Select a frame and open Variable modes in the right panel. Skin switches the brand (" + skins.map((s) => s.name).join(", ") + "); Theme switches Light and Dark."),
    P("2. Every fill, stroke, radius, gap and padding is bound to a variable. Spacing follows the 8 + 4 grid: 8 px steps, 4 px steps only inside controls."),
    P("3. Build screens only from instances. If something is missing, add it to the kit at the right level first."),
    H("Atomic levels", "xl"),
    P("Foundations (variables, styles, icons) -> Primitives (atoms: the 19 UI8Kit codegen primitives and Slot) -> Components (molecules) -> Patterns (organisms) -> Templates -> Screens. A component uses only levels below its own; a screen holds only instances and layout frames."),
    H("Sources", "xl"),
    P("Structure, props and states: ui8kit/codegen " + codegen.commit + ". Look: shadcn/ui new-york-v4 recipes, re-expressed by the UI8Kit rules. Icons: Lucide " + lucideVersion(root) + ". Fonts: Inter, Istok Web, JetBrains Mono (OFL). Compiled by the ui8kit/figma engine (FigCraft)."),
  ]);
  readme.x = 0; readme.y = 0;
  const changelog = card("Changelog", 1040, [H("Changelog", "3xl"), ...CHANGELOG.flatMap((c) => [T(c.version + "  /  " + c.date, "version", { size: "lg", weight: "semibold" }), ...c.notes.map((n) => P("- " + n))])]);
  changelog.x = 0; changelog.y = 0;

  // ---- Foundations ---------------------------------------------------------------------------------------
  const swatch = (t: string) => F(t, { dir: "v", w: 160, gap: 8 }, [
    F("swatch", { dir: "h", w: 160, h: 64, fill: t, stroke: "border", radius: "md" }),
    T(t, "token", { size: "xs", weight: "semibold", w: "fill" }),
    T(skins.map((s) => s.name + " " + toHex8(s.light[t as "primary"] ?? "#000").slice(0, 7) + " / " + toHex8(s.dark[t as "primary"] ?? "#000").slice(0, 7)).join("\n"), "values", { size: "xs", mono: true, color: MUTED, w: "fill" }),
  ]);
  const colors = card("Foundations / Colors", 1440, [H("Colors", "3xl"), P("Theme variables (shadcn tokens) aliasing the Skin collection; values per skin as light / dark. Derived: " + DERIVED.map((d) => d.name).join(", ") + "."),
    F("grid", { dir: "h", w: "fill", wrap: true, gap: 24, crossGap: 32 }, [...TOKENS, ...DERIVED.map((d) => d.name)].map(swatch))]);
  const typography = card("Foundations / Typography", 1440, [H("Typography", "3xl"), P("Text styles text-<size>/<weight>; the family and the weight style are variables, so the skin decides the font (" + skins.map((s) => s.name + ": " + s.fonts.sans).join(", ") + ")."),
    ...(Object.keys(TEXT_SIZES) as TextSize[]).slice().reverse().map((s) => F("text-" + s, { dir: "h", w: "fill", gap: 24, cross: "center" }, [T("text-" + s + " " + TEXT_SIZES[s].join("/"), "name", { size: "xs", mono: true, color: MUTED, w: 160 }), ...WEIGHTS.map((w) => T("Aa " + w, w, { size: s, weight: w }))])),
    F("mono", { dir: "h", w: "fill", gap: 24 }, [T("mono/text-sm", "name", { size: "xs", mono: true, color: MUTED, w: 160 }), T("bun run build  // font-mono", "sample", { size: "sm", mono: true })])]);
  const spacing = card("Foundations / Spacing & Grid", 1440, [H("Spacing & Grid: 8 + 4", "3xl"), P("Spacing variables space/N = N x 4 px. Layout uses 8 px steps; 4 px steps (space/1, 3, 5) only inside controls. No half steps, no arbitrary values."),
    ...[1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32].map((n) => F("space/" + n, { dir: "h", w: "fill", gap: 24, cross: "center" }, [T("space/" + n + "  " + n * 4 + "px" + (n % 2 ? "  controls only" : ""), "name", { size: "xs", mono: true, color: MUTED, w: 240 }), F("bar", { dir: "h", w: n * 4, h: 16, fill: n % 2 ? { token: "primary", alpha: 0.4 } : "primary", radius: "sm" })])),
    H("Breakpoints", "xl"),
    F("breakpoints", { dir: "h", w: "fill", gap: 32, cross: "min" }, ([[1440, 12, 32, 24], [1024, 12, 32, 16], [375, 4, 16, 16]] as const).map(([w, cols, margin, gutter]) =>
      F(w + "", { dir: "v", gap: 8 }, [T(w + " px  /  " + cols + " columns  /  margin " + margin + "  /  gutter " + gutter, "name", { size: "xs", weight: "semibold" }),
        F("columns", { dir: "h", w: Math.round(w / 4 / 8) * 8, h: 96, pad: [0, margin / 4 < 8 ? 8 : 8], gap: 8, stroke: "border", radius: "md" }, Array.from({ length: cols }, (_, i) => F("col " + (i + 1), { dir: "h", w: "fill", h: "fill", fill: { token: "destructive", alpha: 0.15 } })))])))]);
  const radius = card("Foundations / Radius & Effects", 1440, [H("Radius", "3xl"), P("Kit multipliers of the skin's --radius: " + Object.entries(RADIUS_SCALE).map(([k, m]) => "radius-" + k + " = x" + m).join(", ") + "; full for pills. " + skins.map((s) => s.name + ": --radius " + s.radius + " px").join(", ") + "."),
    F("radii", { dir: "h", gap: 32 }, ["sm", "md", "lg", "xl", "full"].map((r) => F("radius-" + r, { dir: "v", gap: 8, cross: "center" }, [F("shape", { dir: "h", w: 96, h: 96, fill: "muted", stroke: "border", radius: r as any }), T(r === "full" ? "full (9999)" : "radius-" + r, "name", { size: "xs", mono: true })]))),
    H("Effects", "3xl"),
    F("effects", { dir: "h", gap: 32, pad: 24 }, ["shadow-xs", "shadow-sm", "shadow-md", "shadow-lg", "ring/focus", "ring/invalid"].map((e) => F(e, { dir: "v", gap: 8, cross: "center" }, [F("shape", { dir: "h", w: 128, h: 96, fill: "card", stroke: "border", radius: "lg", effect: e }), T(e, "name", { size: "xs", mono: true })])))]);
  const icons = built.filter((b) => b.def.level === "foundation");
  const iconCard = card("Foundations / Iconography", 1440, [H("Iconography", "3xl"), P("Lucide " + lucideVersion(root) + " glyphs as components Icon/<Name> (24 px, stroke 2, bound to foreground). Primitives and components place them as instances and rebind the stroke. The components sit below this frame.")]);
  const fx = [colors, typography, spacing, radius, iconCard];
  let fy = 200;
  for (const f of fx) { f.x = 0; f.y = fy; fy += est(f).h + 120; }
  const iconComps = icons.map((b, i) => ({ ...structuredClone(b.spec), node: { ...structuredClone(b.spec.node), x: 32 + (i % 16) * 64, y: fy + Math.floor(i / 16) * 64 } }));
  const foundations = { name: "Foundations", frames: [F("Foundations / Header", { dir: "v", w: 1280, gap: 8, x: 0, y: 0 }, [T("Foundations", "title", { size: "4xl", weight: "bold" }), P("Variables (Skin, Theme, Spacing), text and effect styles, the grid and the icons. Every layer of the file binds these.", 1000, MUTED, "base")]), ...fx], components: iconComps };

  // ---- Levels --------------------------------------------------------------------------------------------
  const pages: FNode[] = [
    { name: "Cover", frames: [cover] }, { name: "Read Me", frames: [readme] }, { name: "Changelog", frames: [changelog] }, foundations,
    componentPage("Primitives", "Primitives", "Atoms: the 19 UI8Kit codegen primitives, Slot and the Select option part. Structure, props and states from ui8kit/codegen; the look from shadcn recipes. Atoms use only foundations.", byLevel("primitive"), kit, est),
    componentPage("Components", "Components", "Molecules: built from primitives only.", byLevel("component"), kit, est),
    componentPage("Patterns", "Patterns", "Organisms: sections built from components and primitives.", byLevel("pattern"), kit, est),
    componentPage("Templates", "Templates", "Page skeletons: patterns with Slot placeholders. Screens follow them.", byLevel("template"), kit, est),
  ];

  // ---- Screens and Themes ------------------------------------------------------------------------------
  const screens: Array<{ name: string; node: FNode }> = [];
  const shot = (s: ScreenDef, skin: string, theme: string, name: string) => {
    const node = s.build();
    node.name = name;
    node.modes = modes(skin, theme);
    const refs = new Set<string>();
    kit.link(node, refs, "screen " + name);
    node._refs = [...refs];
    screens.push({ name, node });
    return node;
  };
  const screenFrames: FNode[] = [];
  let sy = 200;
  const vpLabel = (v: string) => (v === "desktop" ? "1440" : "375");
  const groupsOf = new Map<string, ScreenDef[]>();
  for (const s of app.screens) groupsOf.set(s.name, [...(groupsOf.get(s.name) ?? []), s]);
  for (const [name, list] of groupsOf) {
    screenFrames.push({ ...T(name + "  /  template: " + list[0]!.template, "Section / " + name, { size: "3xl", weight: "semibold" }), x: 0, y: sy });
    sy += 80;
    let sx = 0, rowH = 0;
    for (const s of list) for (const theme of ["Light", "Dark"]) {
      const n = shot(s, first.name, theme, name + " / " + vpLabel(s.viewport) + " / " + theme);
      n.x = sx; n.y = sy;
      const e = est(n);
      sx += e.w + 80; rowH = Math.max(rowH, e.h);
      screenFrames.push(n);
    }
    sy += rowH + 160;
  }
  pages.push({ name: "Screens", frames: [F("Screens / Header", { dir: "v", w: 1280, gap: 8, x: 0, y: 0 }, [T("Screens", "title", { size: "4xl", weight: "bold" }), P("Screens hold only instances and layout frames. Each follows a template.", 1000, MUTED, "base")]), ...screenFrames] });

  const ts = app.screens.find((s) => s.name === app.themes.screen && s.viewport === app.themes.viewport)!;
  const themeFrames: FNode[] = [F("Themes / Header", { dir: "v", w: 1280, gap: 8, x: 0, y: 0 }, [T("Themes", "title", { size: "4xl", weight: "bold" }), P("The same screen in every skin and mode: only the variable modes of the frame differ.", 1000, MUTED, "base")])];
  let ty = 200;
  for (const s of skins) {
    let tx = 0, rh = 0;
    for (const theme of ["Light", "Dark"]) {
      const n = shot(ts, s.name, theme, app.themes.screen + " / " + s.name + " / " + theme);
      n.x = tx; n.y = ty; const e = est(n); tx += e.w + 80; rh = Math.max(rh, e.h);
      themeFrames.push(n);
    }
    ty += rh + 160;
  }
  pages.push({ name: "Themes", frames: themeFrames });

  // strip build-only keys
  const strip = (n: any) => { delete n._refs; for (const c of n.children ?? []) strip(c); };
  for (const p of pages) for (const f of p.frames ?? []) strip(f);
  // link page decorations (doc examples, cover samples) to resolve their variants
  for (const p of pages) for (const f of p.frames ?? []) kit.link(f, new Set(), p.name + " / " + f.name);

  const spec = { collections: collections(skins), styles: styles(skins), pages, componentOrder: kit.order };
  const manifest = {
    app: app.id, title: app.title, kitVersion: KIT_VERSION,
    sources: { codegen: codegen.commit, shadcn: "new-york-v4 (sources/shadcn)", lucide: lucideVersion(root) },
    skins: skins.map((s) => s.id),
    components: built.map((b) => ({ name: b.def.name, level: b.def.level, variants: b.variants.length || 1, uses: [...b.refs].sort() })),
    screens: screens.map((s) => s.name),
  };
  return { spec, manifest, kit, screens, derivations };
}

import { estimate } from "../core/kit";
function estimateNode(n: FNode, kit: Kit) { return estimate(n, kit); }
export { path };
