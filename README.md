# UI8Kit Design

Production-grade Figma files of atomic design, generated from code. Every `apps/<name>` builds exactly one
`.fig` file, and the built files are committed to [`figma/`](figma/), so you can download and import them without
building anything.

| File | What it is |
| --- | --- |
| [`figma/kit.fig`](figma/kit.fig) | The reference kit: foundations, primitives, components, patterns, templates, screens and themes |
| [`figma/dashboard.fig`](figma/dashboard.fig) | The kit plus dashboard screens: overview, customers table, settings |
| [`figma/marketing.fig`](figma/marketing.fig) | The kit plus website screens: landing, pricing, blog |
| [`figma/commerce.fig`](figma/commerce.fig) | The kit plus store screens: catalog, product, cart, checkout |
| [`figma/cabinet.fig`](figma/cabinet.fig) | The kit plus cabinet screens: widgets, a Kanban board, a calendar (month, week, day) |

Previews of every page are in [`figma/previews/`](figma/previews/).

## What is inside a file

1. **Cover, Read Me, Changelog**
2. **Foundations**: color variables, the 8 + 4 spacing scale ([docs/grid.md](docs/grid.md)), radii, text styles, effects, grid and breakpoints
   (1440, 1024, 375) and Lucide icons
3. **Primitives** (atoms): the 19 primitives of [UI8Kit codegen](https://github.com/ui8kit/codegen) plus Slot, with
   states (hover, focus, pressed, disabled, invalid) and a documentation frame each (anatomy, props table, examples)
4. **Components** (molecules): Field, Badge, Alert, Card, Tabs, Menu, Pagination, Toast, Breadcrumb, Avatar, Delta,
   Chip, Kanban Card, Calendar Event and more
5. **Patterns** (organisms): Nav Bar, Sidebar, Data Table, Empty State, Stepper, Login Form, cabinet widgets
   (metric, progress, status breakdown, deadlines, activity feed, note, quick actions), Kanban Board, Calendar and more
6. **Templates**: Dashboard Shell, Settings Page, Auth, Marketing Page, Shop Page, Cabinet Shell
7. **Screens**: login and dashboard at 1440 and 375, light and dark (each app file has its own screens)
8. **Themes**: the same screen in every skin and mode

Two skins, **Default** (the shadcn/ui neutral palette) and **Sky**, each with **Light** and **Dark** modes. Select a
frame in Figma and change its variable modes (right panel, Variable modes) to switch them.

## Using a file in Figma

1. Download a `.fig` from `figma/`.
2. In Figma, open **Drafts**, choose **Import**, and pick the file.
3. Each build replaces the whole file. When a new version comes out, delete your old imported copy and import the
   new one; the generator cannot update a file you have already imported.

Publishing the kit as a team library and relinking the app files to it is described in
[docs/figma-library.md](docs/figma-library.md).

## How it is built

```
skins/*.json ─┐
sources/codegen (structure, props, states) ─┼─▶ packages/* (TypeScript) ─▶ spec JSON ─▶ engine ─▶ .fig
sources/shadcn (visual recipes) ────────────┘
```

The TypeScript packages describe the kit level by level and emit a spec JSON. The engine compiles it into a
`.fig`. Read [docs/architecture.md](docs/architecture.md) for the full picture.

### Requirements

- [Bun](https://bun.sh) 1.2 or newer
- To compile `.fig` files: Rust (cargo) and access to the engine repository, `github.com/ui8kit/figma` (private,
  pinned by `ENGINE_REF` in [scripts/engine.ts](scripts/engine.ts)). Without access you can still run the tests
  and the checks on the committed files.
- To render previews and run the re-import check: the FigCraft CLI (`scripts/get-figcraft-cli.sh`).

### Commands

```sh
bun install
bun test                      # unit tests and the gates on every app
bun run check -- --quick      # the gates without the engine (as CI does without engine access)
bun run build                 # every app: export/<app>/ and figma/<app>.fig + figma/<app>.manifest.json
bun run build kit             # one app
bun run check                 # the gates plus a byte-identical rebuild and a FigCraft re-import
bun run preview               # PNG of every page into export/<app>/preview/ and figma/previews/<app>/
```

Set `UI8KIT_FIGMA_HOME` to an existing engine checkout, or `UI8KIT_FIGMA_TOKEN` to let the build clone it into
`.cache/`. `FIGCRAFT_CLI` points to a FigCraft CLI binary.

## Repository layout

```
apps/            one folder per Figma file (app.ts: title, screens, themes)
packages/
  core/          node builders, the component registry, colour maths
  foundations/   skins -> variables, text and effect styles, icons
  adapters/      codegen-reader (UI8Kit primitives), shadcn-recipes (classes -> nodes by the UI8Kit rules)
  primitives/    level 1, atoms
  components/    level 2, molecules
  patterns/      level 3, organisms
  templates/     level 4, page skeletons
  screens/       screens: instances and layout frames only
  file/          assembles the pages of a file
  checks/        the gates: atomic levels, tokens, 8 + 4 grid, Cyrillic
skins/           Default and Sky
sources/         vendored inputs with their provenance (codegen, shadcn, lucide)
assets/fonts/    the fonts the engine measures text with (OFL)
scripts/         build, check, preview, engine toolchain
figma/           the built .fig files, their manifests and previews (committed)
docs/            architecture and how-to guides
tests/           bun tests
```

## Documentation

- [Architecture](docs/architecture.md)
- [Atomic levels and the rules the checks enforce](docs/atomic-levels.md)
- [Adding a component](docs/adding-a-component.md)
- [Adding a skin](docs/adding-a-skin.md)
- [Adding an app](docs/adding-an-app.md)
- [The engine](docs/engine.md)
- [Using the kit as a Figma library](docs/figma-library.md) (not verified yet)
- [Contributing](CONTRIBUTING.md)

## License

MIT, copyright 2026 UI8Kit. Third-party material is listed in [THIRD_PARTY.md](THIRD_PARTY.md), with the license
texts in [licenses/](licenses/).

## Acknowledgements

Thank you to the projects this kit is built on:

- [FigCraft](https://github.com/storytold/figcraft) by storytold: the design engine and `.fig` writer the compiler is
  built on.
- [shadcn/ui](https://github.com/shadcn-ui/ui): the visual recipes of the components.
- [Lucide](https://github.com/lucide-icons/lucide): the icons.
