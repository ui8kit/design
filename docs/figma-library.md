# Using the kit as a Figma library

> **Status: not verified yet.** The steps below are the intended workflow; they have not been tested end to end in
> Figma with these files.

Every app file carries its own copy of the kit, because a standalone `.fig` cannot link to a published library.
The kit pages of every file are built from the same packages, so the component sets, variant names and property
names are identical in `figma/kit.fig` and in every app file.

## Workflow

1. Import `figma/kit.fig` into your team space and publish it as a library (Assets panel, Libraries, Publish).
2. Import an app file, for example `figma/dashboard.fig`.
3. In the app file, open the Assets panel, Libraries, and use **Swap library** to replace the local components with
   the published kit, matching by name.
4. Delete the local kit pages (Foundations to Templates) from the app file once its screens point at the library.

## Caveats

- Figma matches components across libraries by their keys, which Figma assigns when it publishes. Local components
  of an imported file have no library key, so swapping may need to match by name and may need a manual step per
  component. [?]
- Variables are matched by collection and variable name; both are identical across files.
- Each rebuild produces new files. Relink after you import a new version.
