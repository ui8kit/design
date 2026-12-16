// Reads the UI8Kit codegen primitives (sources/codegen, vendored at a pinned commit, see sources/codegen/SOURCE.md):
// specs/primitives.json gives every primitive's parts and props; bricks/<dir>.data.json gives showcase examples.
// Bricks carry structure, props and states only: their classes are empty, the look comes from the shadcn recipes.
import fs from "node:fs";
import path from "node:path";

export interface CgProp { name: string; type: "string" | "bool" | "items" | string; enum?: string[]; passthrough?: boolean; docs?: string; required?: boolean }
export interface CgPart { name: string; docs?: string; elements?: string[]; props: CgProp[] }
export interface CgPrimitive { id: string; dir: string; docs: string; parts: CgPart[] }
export interface CgExample { name: string; props: Record<string, unknown> }

const HIDDEN = new Set(["Class", "Attrs", "Children"]);

export class Codegen {
  readonly primitives: CgPrimitive[];
  readonly commit: string;
  constructor(readonly root: string) {
    const dir = path.join(root, "sources/codegen");
    const spec = JSON.parse(fs.readFileSync(path.join(dir, "primitives.json"), "utf8"));
    this.primitives = spec.primitives.map((p: any) => ({ id: p.id, dir: p.dir, docs: p.docs, parts: p.parts.map((pt: any) => ({ name: pt.name, docs: pt.docs, elements: pt.elements, props: pt.props.filter((x: any) => !HIDDEN.has(x.name)).map((x: any) => ({ name: x.name, type: x.type, enum: x.enum, passthrough: x.passthrough, docs: x.docs, required: x.required })) })) }));
    this.commit = /commit:\s*([0-9a-f]{7,40})/.exec(fs.readFileSync(path.join(dir, "SOURCE.md"), "utf8"))?.[1] ?? "unknown";
  }
  get(dir: string): CgPrimitive {
    const p = this.primitives.find((x) => x.dir === dir);
    if (!p) throw new Error("codegen: no primitive " + dir);
    return p;
  }
  part(dir: string, name?: string): CgPart {
    const p = this.get(dir);
    return name ? p.parts.find((x) => x.name === name)! : p.parts[0]!;
  }
  examples(dir: string): CgExample[] {
    const f = path.join(this.root, "sources/codegen/bricks", dir + ".data.json");
    if (!fs.existsSync(f)) return [];
    const d = JSON.parse(fs.readFileSync(f, "utf8"));
    return Object.entries(d.showcase ?? {}).map(([name, v]: [string, any]) => ({ name, props: v.props ?? {} }));
  }
}

/** default Figma mapping of a codegen prop (a primitive may override it): pEnum -> variant, pBool -> boolean,
 *  pStr -> text, passthrough attributes -> code only */
export function defaultMapping(p: CgProp): string {
  if (p.passthrough) return "code only (HTML attribute)";
  if (p.type === "bool") return "boolean property";
  if (p.enum) return "variant property";
  if (p.type === "items") return "repeated child instances";
  return "text property";
}
