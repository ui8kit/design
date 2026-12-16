# Adding an app

An app is one Figma file. It carries the whole kit (a standalone `.fig` cannot link to a library), plus its own
screens.

1. Create `apps/<id>/app.ts`:

   ```ts
   import type { AppDef } from "../../packages/file";
   import { SHOP_SCREENS } from "../../packages/screens/shop";
   export default {
     id: "shop", title: "Shop", description: "Catalog, product and checkout screens.",
     screens: SHOP_SCREENS,
     themes: { screen: "Catalog", viewport: "desktop" },
   } satisfies AppDef;
   ```
2. Write the screens in `packages/screens/`. Screens hold only instances and layout frames. Every new element
   goes into the shared packages first, at its level, so all files keep the same components.
3. `bun run build <id>` writes `figma/<id>.fig`; `bun run preview <id>` renders it.
