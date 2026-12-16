import { describe, expect, test } from "bun:test";
import path from "node:path";
import { Kit } from "../packages/core/kit";
import { F, I, T } from "../packages/core/node";
import { atomic, cyrillicSpec, grid, tokens } from "../packages/checks";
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
      { name: "Button", level: "primitive", group: "t", description: "", build: () => F("button", { dir: "h", gap: 4, pad: [0, 12], h: 36 }) },
    );
    k.buildAll();
    expect(grid(k, []).map((f) => f.rule + " " + f.where)).toEqual(["GRID001 Card > card"]);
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
