# Adding a component

1. **Pick the level.** Ask what the component is made of. Only foundations: a primitive. Primitives: a component.
   Components: a pattern. Patterns with slots for content: a template.
2. **Find the recipe.** If shadcn/ui has it, add the registry source to `sources/shadcn/new-york-v4/<name>.tsx`
   (from `https://ui.shadcn.com/r/styles/new-york-v4/<name>.json`, the `files[0].content` field) and read its
   classes with `loadRecipes()`. Convert classes with `tw(classes, scope, state)`; scope is `"control"` only
   for the controls listed in `packages/checks`.
3. **Write the definition** in the package of its level:

   ```ts
   defs.push({
     name: "Banner", level: "component", group: "Feedback",
     description: "A full-width announcement.",
     source: "shadcn alert + Button",
     axes: [{ name: "Variant", values: ["default", "destructive"] }],
     properties: [{ name: "Text", type: "text", ref: "text", default: "New version available" }],
     build: (v) => F("banner", { dir: "h", w: 640, pad: 16, gap: 16, fill: "card", stroke: "border", radius: "lg" }, [
       T("New version available", "text", { size: "sm", w: "fill", ref: "text" }),
       I("Button", { variant: { Variant: "outline", Size: "sm" }, props: { Label: "Update" } }),
     ]),
     anatomy: ["banner: surface", "text", "action: Button"],
   });
   ```

   - Paints take token names (`"card"`, `{ token: "primary", alpha: 0.2 }`), never colours.
   - Text properties need a text layer with the same `ref`; boolean properties hide the layer with that `ref`;
     instance-swap properties point at an instance with that `ref`.
   - Instances name their component and as many variant axes as they need; missing axes take the first value.
4. **Use it** in a higher level or a screen with `I("Banner", ...)`.
5. **Run** `bun test` and `bun run check`, then `bun run build` and `bun run preview`, and look at the PNGs.
