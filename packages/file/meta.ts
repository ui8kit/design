export const KIT_VERSION = "0.2.0";
export const CHANGELOG = [
  {
    version: "0.2.0", date: "2026-12-17",
    notes: [
      "Strict 8 px grid: controls are 32, 40 or 48 px high (sm, default, lg), line heights are multiples of 8, borders take no layout space, a Separator is an 8 px band, Badge is 24 px high, viewports are 1440 x 896 and 375 x 816.",
      "Tighter checks: GRID003 at every level, GRID004 for control heights and GRID005 on the sizes FigCraft measures in the built file (docs/grid.md).",
      "Login: the password field shows a masked value (Field Type=password).",
      "Cabinet: Brand, Delta, Chip, Status Dot, Progress Item, Legend Item, Activity Item, Deadline Item, Quick Action, Kanban Card, Calendar Event, Event Block and Day Number components; Cabinet Sidebar, Search Palette, Filter Bar, seven widgets, Kanban Board and Calendar patterns; the Cabinet Shell template; the cabinet app file.",
    ],
  },
  {
    version: "0.1.0", date: "2026-12-16",
    notes: [
      "First release: Foundations, 21 primitives (19 UI8Kit codegen primitives, Slot, Select Option), components, patterns, templates, screens and themes.",
      "Skins Default (shadcn neutral) and Sky, each with Light and Dark modes.",
      "Automated checks: atomic levels, 8 + 4 grid, token bindings, no Cyrillic text, byte-identical rebuilds.",
      "App files dashboard, marketing and commerce, with shared app components, patterns and templates added to the kit.",
    ],
  },
];
