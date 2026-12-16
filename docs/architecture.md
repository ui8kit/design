# Architecture

UI8Kit Design turns code into Figma files. Nothing in a `.fig` is drawn by hand: change the packages and rebuild.

## The pipeline

```
sources/codegen  ──▶ adapters/codegen-reader ──┐   structure, props, states, examples
sources/shadcn   ──▶ adapters/shadcn-recipes ──┤   class strings -> node options (UI8Kit rules)
skins/*.json     ──▶ foundations ──────────────┤   variables, styles, icons
                                               ▼
              primitives ─▶ components ─▶ patterns ─▶ templates      (packages/*, one level each)
                                               ▼
                    file (pages)  +  apps/<name>/app.ts (screens)
                                               ▼
                    export/<name>/<name>.json (spec JSON)
                                               ▼
                    engine (ui8kit/figma at ENGINE_REF) ─▶ <name>.fig + <name>.figcraft
                                               ▼
                    figma/<name>.fig, figma/<name>.manifest.json, figma/previews/<name>/
```

## Packages

| Package | Role |
| --- | --- |
| `core/node.ts` | Builders for spec nodes: `F` (frame), `T` (text), `I` (instance), `G` (icon glyph). Paints, gaps, paddings and radii are always variable bindings. |
| `core/kit.ts` | The component registry. A `ComponentDef` has a level, variant axes, properties and a `build` function. The kit expands variants, lays them out, resolves partial variant names and records which component uses which. |
| `core/color.ts` | oklch, hsl and rgb to hex for the skins. |
| `foundations/` | Skins to variable collections (Skin, Theme, Spacing), text and effect styles, Lucide icons as `Icon/<Name>`. |
| `adapters/codegen-reader` | Reads `sources/codegen/primitives.json` and the showcase examples. |
| `adapters/shadcn-recipes` | Reads the shadcn registry sources (`cva` recipes and `data-slot` class names) and converts classes to node options with `tw()`, by the UI8Kit rules. |
| `primitives/`, `components/`, `patterns/`, `templates/` | The atomic levels, one package each. |
| `screens/` | Screens: layout frames and instances only. |
| `file/` | Assembles the pages of one file from the kit and an app definition. |
| `checks/` | The gates (atomic levels, tokens, grid, Cyrillic). |

## Variables

- **Skin**: one mode per skin. Raw values: `color/<token>/light`, `color/<token>/dark`, `size/radius-*`,
  `font/*`, `shadow/*`.
- **Theme**: modes Light and Dark. The semantic tokens every layer binds (`background`, `primary`, `radius-md`,
  `font-sans`, `shadow-sm/0/x`, ...), aliasing the Skin collection.
- **Spacing**: one mode, `8+4`. `space/N` is N x 4 px.

A frame picks its skin with the Skin mode and light or dark with the Theme mode.

## Spec JSON

The engine reads `{ collections, styles, pages, componentOrder }`. A page has `frames` and `components`. A
component is `{ name, variants: [{ name: "Axis=Value, ...", node }], properties }` or `{ name, node }`. A node
is `{ type, name, props, bind, styles, children, ref }`; `bind` maps a field to a variable
(`"fills/0/color": "primary"`), `ref` names the layer a component property drives. An instance is
`{ type: "instance", component, variant, properties, overrides }`; an instance-swap value is
`"@component:Icon/Name"`.

## Determinism

The same sources give the same bytes. `figma/<name>.manifest.json` records the SHA-256 of the `.fig` and of the
spec, and `bun run check` fails when the committed file no longer matches the sources.
