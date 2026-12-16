# The engine

The `.fig` writer is the **ui8kit/figma engine**: a Rust compiler from spec JSON to `.fig` and `.figcraft`,
built on [FigCraft](https://github.com/storytold/figcraft) (vendored and patched inside the engine repository).
It is the only external code the build runs.

- Repository: `github.com/ui8kit/figma` (private).
- Pinned commit: `ENGINE_REF` in [scripts/engine.ts](../scripts/engine.ts).
- Command: `ui8figma-engine --font-dir <dir> ... SPEC.json OUT.fig OUT.figcraft`.

Finding it:

1. `UI8KIT_FIGMA_ENGINE`: a prebuilt binary.
2. `UI8KIT_FIGMA_HOME`: a checkout of the engine repository at `ENGINE_REF`, built with `cargo build --release`
   on first use.
3. Otherwise the build clones the repository into `.cache/ui8kit-figma` at `ENGINE_REF`, using
   `UI8KIT_FIGMA_TOKEN` when it is set (the token is not stored in the clone).

The FigCraft CLI (release 0.18.1 from storytold/figcraft) renders previews and re-imports the `.fig` for the
check. `scripts/get-figcraft-cli.sh` downloads it into `tools/figcraft-cli/`, or set `FIGCRAFT_CLI`.

Fonts come from `assets/fonts/` only, so a build gives the same bytes on every machine.

## Known writer notes

The engine prints two notes while writing a `.fig`: preferred values of instance-swap properties and the code
syntax of variables are kept in the `.figcraft` file but not written to the `.fig`.
