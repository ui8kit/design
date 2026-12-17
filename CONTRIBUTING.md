# Contributing

Thank you for helping. A few rules keep the kit consistent.

## Ground rules

- **English only.** Code, comments, docs, commit messages, layer names and texts. The check fails on any Cyrillic
  character.
- **Code, not clicks.** Never edit a `.fig` by hand; change the packages and rebuild.
- **Atomic levels.** A component uses only levels below its own; screens hold only instances and layout frames.
  See [docs/atomic-levels.md](docs/atomic-levels.md).
- **Tokens only.** No raw colours; every paint binds a variable. Radii are the kit's `radius-*` multipliers.
- **8 + 4 grid.** Every size and space is a multiple of 8 px; 4 px only for small elements and inside controls; controls are 32, 40 or 48 px high; no half steps (docs/grid.md).
- **Same names everywhere.** Component, variant and property names are shared by every app file.

## Workflow

```sh
bun install
bun test
bun run check -- --quick       # no engine needed
bun run build && bun run check # with the engine
bun run preview                # look at the PNGs before you commit
```

Commit the rebuilt `figma/<app>.fig`, its manifest and `figma/previews/<app>/` together with the source change,
so the files always match the sources (CI checks this).

## Updating vendored sources

`sources/` holds inputs copied from other projects, each with a `SOURCE.md` that names the origin and version.
Replace the files, update `SOURCE.md`, update `THIRD_PARTY.md` if the licence changes, and rebuild.
