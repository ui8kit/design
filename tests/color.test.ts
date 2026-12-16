import { expect, test } from "bun:test";
import { toHex8, withAlpha } from "../packages/core/color";
import { parseShadow } from "../packages/foundations/skins";
import { tw } from "../packages/adapters/shadcn-recipes/tw";

test("colours", () => {
  expect(toHex8("oklch(1 0 0)")).toBe("#ffffffff");
  expect(toHex8("oklch(0 0 0)")).toBe("#000000ff");
  expect(toHex8("hsl(0 0% 100%)")).toBe("#ffffffff");
  expect(toHex8("rgb(0 0 0 / 0.1)")).toBe("#0000001a");
  expect(withAlpha("#ff0000ff", 0.5)).toBe("#ff000080");
});

test("shadows", () => {
  const [a, b] = parseShadow("0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)");
  expect(a).toEqual({ x: 0, y: 1, blur: 3, spread: 0, color: "#0000001a" });
  expect(b.spread).toBe(-1);
});

test("tw: UI8Kit snapping", () => {
  const r = tw("flex gap-1.5 px-3 py-2 h-9 bg-primary/90 text-primary-foreground", "control");
  expect(r.frame.gap).toBe(8);           // half step -> 4 px grid
  expect(r.frame.pad).toEqual([8, 12, 8, 12]);
  expect(r.frame.h).toBe(36);
  expect(r.frame.fill).toEqual({ token: "primary", alpha: 0.9 });
  const l = tw("gap-3 px-4 py-3", "layout");
  expect(l.frame.gap).toBe(16);          // 4 px step outside a control -> 8 px grid
  expect(l.notes.length).toBe(2);
  expect(tw("hover:bg-accent", "control", "hover").frame.fill).toBe("accent");
  expect(tw("hover:bg-accent", "control").frame.fill).toBeUndefined();
  expect(tw("dark:bg-input/30", "control").frame.fill).toBeUndefined();
});
