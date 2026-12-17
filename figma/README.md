# Built files

| File | App | Pages |
| --- | --- | --- |
| `kit.fig` | `apps/kit` | Cover, Read Me, Changelog, Foundations, Primitives, Components, Patterns, Templates, Screens, Themes |
| `dashboard.fig` | `apps/dashboard` | The same pages; Screens: Overview, Customers, Settings |
| `marketing.fig` | `apps/marketing` | The same pages; Screens: Landing, Pricing, Blog |
| `commerce.fig` | `apps/commerce` | The same pages; Screens: Catalog, Product, Cart, Checkout |
| `cabinet.fig` | `apps/cabinet` | The same pages; Screens: Cabinet (widgets), Board, Calendar month, Calendar week, Calendar day |

All five files share the same components with the same names, so an app file can be relinked to a published kit library (see `docs/figma-library.md`).

`<app>.manifest.json` lists the sources, the components with their levels and the SHA-256 of the file.
`previews/<app>/` has a PNG of every page.

Import a file in Figma with Drafts, Import. Delete the previous copy first: every build replaces the whole file.
