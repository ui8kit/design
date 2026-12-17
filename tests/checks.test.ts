import { describe, expect, test } from "bun:test";
import path from "node:path";
import { Kit } from "../packages/core/kit";
import { F, I, T } from "../packages/core/node";
import { atomic, cyrillicSpec, grid, measured, tokens } from "../packages/checks";
import { buildFile } from "../packages/file";
import kitApp from "../apps/kit/app";

const ROOT = path.resolve(import.meta.dir, "..");
const tiny = () => new Kit().add(
  { name: "Atom", level: "primitive", group: "t", description: "", build: () => F("atom", { dir: "h", w: 16, h: 16, fill: "primary" }) },
  { name: "Organism", level: "pattern", group: "t", description: "", build: () => F("org", { dir: "h" }, [I("Atom")]) },
  { name: "Molecule", level: "component", group: "t", description: "", build: () => F("mol", { dir: "h", gap: 8 }, [I("Organism")]) },
);

describe("atomic check", () => {
  test("a molecule that uses an organism fails", () => {
    const k = tiny(); k.buildAll();
    expect(atomic(k, []).map((f) => f.rule)).toEqual(["ATOM001"]);
  });
  test("a styled frame or a text layer in a screen fails", () => {
    const k = tiny(); k.buildAll();
    const screen = F("screen", { dir: "v", fill: "background" }, [F("box", { dir: "h", fill: "card" }), T("hello", "t"), I("Atom")]);
    expect(atomic(k, [{ name: "s", node: screen }]).filter((f) => f.rule === "ATOM002").map((f) => f.where)).toEqual(["screen > box", "screen > t"]);
  });
  test("an unknown component cannot be placed", () => {
    expect(() => tiny().link(I("Nope"), new Set(), "x")).toThrow();
  });
});

describe("token check", () => {
  test("a raw fill fails", () => {
    const spec = { pages: [{ name: "p", frames: [{ type: "frame", name: "f", props: { fills: [{ type: "solid", color: "#ff0000" }] } }] }] };
    expect(tokens(spec).map((f) => f.rule)).toEqual(["TOKEN001"]);
  });
  test("an unbound radius fails", () => {
    const spec = { pages: [{ name: "p", frames: [{ type: "frame", name: "f", props: { cornerRadius: 6 } }] }] };
    expect(tokens(spec).map((f) => f.rule)).toEqual(["TOKEN002"]);
  });
});

describe("grid check", () => {
  test("a 4 px step outside a control fails, inside a control passes", () => {
    const k = new Kit().add(
      { name: "Card", level: "component", group: "t", description: "", build: () => F("card", { dir: "v", gap: 12, pad: 16 }) },
      { name: "Button", level: "primitive", group: "t", description: "", build: () => F("button", { dir: "h", gap: 4, pad: [0, 12], h: 40 }) },
    );
    k.buildAll();
    expect(grid(k, []).map((f) => f.rule + " " + f.where)).toEqual(["GRID001 Card > card"]);
  });
});

describe("strict 8 px grid", () => {
  test("a 36 px button fails GRID004, 40 px passes", () => {
    const mk = (h: number) => { const k = new Kit().add({ name: "Button", level: "primitive", group: "t", description: "", build: () => F("button", { dir: "h", pad: [0, 16], h }) }); k.buildAll(); return grid(k, []).map((f) => f.rule); };
    expect(mk(36)).toContain("GRID004");
    expect(mk(40)).toEqual([]);
  });
  test("a fixed 900 px pattern height fails, a 4 px size passes only for a small element", () => {
    const k = new Kit().add(
      { name: "Panel", level: "pattern", group: "t", description: "", build: () => F("panel", { dir: "v", w: 256, h: 900 }) },
      { name: "Chip", level: "component", group: "t", description: "", build: () => F("chip", { dir: "h", h: 20, gap: 4 }) },
      { name: "Card", level: "component", group: "t", description: "", build: () => F("card", { dir: "h", h: 20 }) },
    );
    k.buildAll();
    expect(grid(k, []).map((f) => f.rule + " " + f.where)).toEqual(["GRID003 Panel > panel", "GRID003 Card > card"]);
  });
  test("measured sizes off the grid fail GRID005", () => {
    const doc = { pages: [1, 2], nodes: {
      "1": { type: "page", name: "Components", width: 0, height: 0, children: [3] },
      "2": { type: "page", name: "Screens", width: 0, height: 0, children: [5] },
      "3": { type: "componentSet", name: "Stat", width: 300, height: 200, children: [4] },
      "4": { type: "component", name: "Trend=up", width: 256, height: 134 },
      "5": { type: "frame", name: "Dashboard / 1440 / Light", width: 1440, height: 896, children: [6] },
      "6": { type: "instance", name: "Chart Panel", width: 1120, height: 346 },
    } };
    expect(measured(doc, "x").map((f) => f.rule + " " + f.where)).toEqual(["GRID005 x / Stat [Trend=up]", "GRID005 x / Dashboard / 1440 / Light > Chart Panel"]);
  });
});

describe("cyrillic check", () => {
  test("finds Cyrillic in a layer name", () => {
    expect(cyrillicSpec({ pages: [{ name: "\u041f\u0440\u0438\u0432\u0435\u0442" }] }, "x").length).toBe(1);
    expect(cyrillicSpec({ pages: [{ name: "Hello" }] }, "x").length).toBe(0);
  });
});

describe("the kit file", () => {
  const res = buildFile(ROOT, kitApp);
  test("passes every gate", () => {
    expect(atomic(res.kit, res.screens)).toEqual([]);
    expect(tokens(res.spec)).toEqual([]);
    expect(grid(res.kit, res.screens)).toEqual([]);
    expect(cyrillicSpec(res.spec, "kit")).toEqual([]);
  });
  test("has the 8 sections", () => {
    expect(res.spec.pages.map((p: any) => p.name)).toEqual(["Cover", "Read Me", "Changelog", "Foundations", "Primitives", "Components", "Patterns", "Templates", "Screens", "Themes"]);
  });
  test("covers the 19 codegen primitives", () => {
    const names = [...res.kit.defs.values()].filter((d) => d.level === "primitive").map((d) => d.name);
    for (const p of ["Box", "Text", "Button", "Link", "Icon", "Image", "Label", "Input", "Textarea", "Select", "Checkbox", "Radio", "Switch", "Meter", "Progress", "Separator", "Disclosure", "Dialog", "Form", "Slot"]) expect(names).toContain(p);
  });
  test("is deterministic", () => {
    expect(JSON.stringify(buildFile(ROOT, kitApp).spec)).toBe(JSON.stringify(res.spec));
  });
});
