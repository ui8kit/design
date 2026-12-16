# Adding a skin

1. Create `skins/<id>.json` (see `skins/skin.schema.json`):

   ```json
   {
     "id": "ocean", "name": "Ocean", "description": "...",
     "radius": 8,
     "fonts": { "sans": "Inter", "mono": "JetBrains Mono" },
     "fontStyles": { "normal": "Regular", "medium": "Medium", "semibold": "SemiBold", "bold": "Bold" },
     "light": { "background": "oklch(1 0 0)", "...": "every shadcn token" },
     "dark": { "background": "oklch(0.145 0 0)", "...": "every shadcn token" },
     "shadows": { "light": { "xs": "...", "sm": "...", "md": "...", "lg": "..." }, "dark": { "...": "..." } }
   }
   ```

   Colours may be any CSS colour (oklch, hsl, rgb, hex). `light` and `dark` must list all 32 shadcn tokens,
   including `destructive-foreground`. The radius scale is derived with the kit multipliers (sm x0.6, md x0.8,
   lg x1, xl x1.4); do not set it per skin.
2. Add the id to `skins/index.json`. The order is the order of the Skin modes.
3. If the skin uses a new font, add its files and OFL licence to `assets/fonts/<Family>/`, add the folder to
   `FONT_DIRS` in `scripts/engine.ts`, and list it in `THIRD_PARTY.md`. The engine measures text only with
   these fonts.
4. Rebuild. Every app gets a new Skin mode and a new row on its Themes page.
