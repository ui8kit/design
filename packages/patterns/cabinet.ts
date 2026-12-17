// Level 3, Patterns for cabinets: navigation, widgets and views (Kanban board, calendar).
// Built from components and primitives only; screens set their texts with overrides (ov in core/compose.ts).
import type { ComponentDef } from "../core/kit";
import { F, G, I, type FNode } from "../core/node";
import { btn, iconBtn, link, ntext, swap } from "../core/compose";

const card = (name: string, w: number, kids: FNode[], gap = 16) => F(name, { dir: "v", w, pad: 24, gap, fill: "card", stroke: "border", radius: "xl", effect: "shadow-xs" }, kids);
const head = (title: string, extra?: FNode) => F("head", { dir: "h", w: "fill", gap: 8, main: "space-between", cross: "center" }, [ntext("title", title, "p"), ...(extra ? [extra] : [])]);
const nav = (label: string, icon: string, active: boolean) => I("Nav Item", { variant: { State: active ? "Active" : "Default" }, props: { Label: label, Icon: swap(icon) }, w: "fill", name: label });

export const BOARD = [
  { id: "backlog", label: "Backlog", color: "chart-5", cards: [["Update stock levels", "Warehouse", "none", "", "NP"], ["Plan January promo", "Marketing", "none", "Jan 4", "LC"]] },
  { id: "todo", label: "To do", color: "chart-1", cards: [["Confirm delivery slot", "Noah Ellis", "info", "Dec 20", "KM", "delivery"], ["Prepare invoice", "Ava Park", "warning", "Dec 21", "LC", "billing"], ["Call back supplier", "Northwind", "critical", "", "AP", "urgent"]] },
  { id: "doing", label: "In progress", color: "chart-3", limit: 3, cards: [["Pack order #1042", "Olivia Reed", "critical", "Today", "AP", "urgent"], ["Refund request", "Liam Chen", "warning", "Dec 18", "KM", "billing"], ["Replace damaged lamp", "Nora Patel", "none", "Dec 19", "AP"]] },
  { id: "done", label: "Done", color: "chart-2", cards: [["Ship order #1040", "Kai Morgan", "none", "", "AP"], ["Close ticket #88", "Olivia Reed", "none", "", "NE"]] },
];

/** December 2026, weeks from Monday; [day, outside] */
const MONTH: Array<Array<[number, boolean]>> = [
  [[30, true], [1, false], [2, false], [3, false], [4, false], [5, false], [6, false]],
  ...[7, 14, 21].map((s) => Array.from({ length: 7 }, (_, i) => [s + i, false] as [number, boolean])),
  [[28, false], [29, false], [30, false], [31, false], [1, true], [2, true], [3, true]],
];
const MONTH_EVENTS: Record<number, Array<[string, string, string, "timed" | "all-day"]>> = {
  3: [["chart-1", "10:00", "Inventory sync", "timed"]], 10: [["chart-1", "10:00", "Inventory sync", "timed"]],
  14: [["chart-2", "", "Winter sale", "all-day"], ["chart-1", "10:00", "Weekly planning", "timed"]],
  15: [["chart-2", "", "Winter sale", "all-day"], ["destructive", "15:00", "Product demo", "timed"], ["chart-5", "12:00", "Payroll", "timed"]],
  16: [["chart-2", "", "Winter sale", "all-day"], ["chart-5", "09:00", "Onboarding", "timed"]],
  17: [["chart-2", "", "Winter sale", "all-day"], ["chart-3", "", "Stock audit", "all-day"], ["chart-1", "09:00", "Team standup", "timed"], ["destructive", "09:15", "Supplier call", "timed"], ["chart-5", "11:00", "Order review", "timed"], ["chart-2", "13:00", "Lunch with partners", "timed"], ["chart-3", "16:00", "Courier pickup", "timed"]],
  18: [["chart-2", "", "Winter sale", "all-day"], ["chart-1", "14:00", "Retrospective", "timed"]],
  21: [["chart-1", "10:00", "Weekly planning", "timed"]], 23: [["chart-3", "22:00", "Night restock", "timed"]],
  25: [["chart-4", "", "Holiday", "all-day"]], 26: [["chart-4", "", "Holiday", "all-day"]], 31: [["destructive", "16:00", "Year-end close", "timed"]],
};
/** the week of Dec 14: [day index, start hour, hours, colour, title, time] */
const WEEK_EVENTS: Array<[number, number, number, string, string, string]> = [
  [0, 10, 1, "chart-1", "Weekly planning", "10:00 - 11:00"], [1, 15, 1.5, "destructive", "Product demo", "15:00 - 16:30"],
  [2, 9, 3, "chart-5", "Onboarding", "09:00 - 12:00"], [3, 9, 0.5, "chart-1", "Team standup", "09:00"], [3, 11, 1.5, "chart-5", "Order review", "11:00 - 12:30"],
  [3, 13, 1, "chart-2", "Lunch with partners", "13:00 - 14:00"], [3, 16, 0.5, "chart-3", "Courier pickup", "16:00"], [4, 14, 1, "chart-1", "Retrospective", "14:00 - 15:00"],
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from({ length: 12 }, (_, i) => 8 + i);
const HOUR = 48, COL = 152, HOURS_W = 56;

const toolbar = (mode: string, compact: boolean) => {
  const tabs = I("Tabs", { variant: { Active: mode === "month" ? "1" : mode === "week" ? "2" : "3" }, props: { "Tab 1": "Month", "Tab 2": "Week", "Tab 3": "Day" } });
  const nav = F("nav", { dir: "h", gap: 8, cross: "center" }, [iconBtn("ChevronLeft", "outline"), iconBtn("ChevronRight", "outline"), ...(compact ? [] : [btn("Today", "outline")])]);
  const title = ntext("period", mode === "month" ? "December 2026" : mode === "week" ? "Dec 14 - 20, 2026" : "Thursday, Dec 17", "h4");
  return compact
    ? F("toolbar", { dir: "v", w: "fill", gap: 16 }, [F("row", { dir: "h", w: "fill", main: "space-between", cross: "center" }, [title, nav]), tabs])
    : F("toolbar", { dir: "h", w: "fill", gap: 16, cross: "center" }, [nav, title, F("spacer", { dir: "h", w: "fill", h: 8 }), tabs]);
};

const hourColumn = () => F("hours", { dir: "v", w: HOURS_W }, HOURS.map((h) => F("hour " + h, { dir: "h", w: "fill", h: HOUR, pad: [0, 8] }, [ntext("label", String(h).padStart(2, "0") + ":00", "small", "muted")])));
const dayColumn = (day: number, w: number, events: typeof WEEK_EVENTS) => F("day " + DAYS[day], { dir: "none", w, h: HOUR * HOURS.length }, [
  ...HOURS.map((h, i) => ({ ...F("slot " + h, { dir: "h", w, h: HOUR, stroke: "border", sides: [0, 0, 1, 1] }), x: 0, y: i * HOUR })),
  ...events.filter((e) => e[0] === day).map((e) => ({ ...I("Event Block", { variant: { Color: e[3], Length: e[2] < 1 ? "short" : "long" }, props: { Title: e[4], Time: e[5] }, w: w - 8, h: Math.max(24, e[2] * HOUR), name: e[4] }), x: 4, y: (e[1] - 8) * HOUR })),
]);

export function cabinetPatterns(): ComponentDef[] {
  const defs: ComponentDef[] = [];

  defs.push({
    name: "Cabinet Sidebar", level: "pattern", group: "Navigation", source: "derived: Brand, Nav Item, Text",
    description: "The sidebar of a cabinet: brand, workspace pages, design system pages and the cabinet views.",
    axes: [{ name: "Active", values: ["cabinet", "board", "calendar"] }],
    build: (v) => {
      const group = (label: string, items: FNode[]) => F("group " + label.toLowerCase(), { dir: "v", w: "fill", pad: 8, gap: 0 }, [ntext("label", label, "small", "muted"), ...items]);
      return F("cabinet sidebar", { dir: "v", w: 256, h: 896, pad: 8, gap: 8, fill: "sidebar", stroke: "sidebar-border", sides: [0, 1, 0, 0] }, [
        F("header", { dir: "h", w: "fill", pad: 8 }, [I("Brand")]),
        group("Workspace", [nav("Overview", "LayoutDashboard", false), nav("Sign in", "Lock", false), nav("Landing page", "House", false)]),
        group("Design system", [nav("Primitives", "Package", false), nav("Components", "Layers", false)]),
        group("Cabinet", [nav("Cabinet", "ChartColumn", v.Active === "cabinet"), nav("Board", "SquareKanban", v.Active === "board"), nav("Calendar", "CalendarDays", v.Active === "calendar")]),
        F("spacer", { dir: "v", w: "fill", h: "fill" }),
        F("footer", { dir: "v", w: "fill", pad: 8 }, [ntext("product", "UI8Kit", "span"), ntext("version", "Version 0.1.0", "small", "muted")]),
      ]);
    },
    anatomy: ["header: Brand", "groups: Workspace, Design system, Cabinet (Nav Item)", "footer: product and version"],
  });

  defs.push({
    name: "Search Palette", level: "pattern", group: "Navigation", source: "shadcn command (cmdk) layout: Input, Separator, Nav Item, Text",
    description: "A quick switcher: a query and the matching pages.",
    build: () => F("search palette", { dir: "v", w: 480, pad: 8, gap: 8, fill: "popover", stroke: "border", radius: "xl", effect: "shadow-lg" }, [
      I("Input", { variant: { State: "Focus", Content: "Value" }, props: { Value: "cal", "Show icon": true }, w: "fill" }),
      I("Separator", { variant: { Orientation: "horizontal" }, w: "fill" }),
      F("results", { dir: "v", w: "fill", pad: [0, 8], gap: 0 }, [ntext("label", "Pages", "small", "muted"), nav("Calendar", "CalendarDays", true), nav("Cabinet", "ChartColumn", false), nav("Components", "Layers", false)]),
      F("footer", { dir: "h", w: "fill", pad: [0, 8], h: 24, cross: "center" }, [ntext("hint", "Enter to open, Esc to close", "small", "muted")]),
    ]),
    anatomy: ["query: Input with a search glyph", "results: Nav Item rows", "footer: key hint"],
  });

  defs.push({
    name: "Filter Bar", level: "pattern", group: "Forms", source: "derived: Input, Chip, Button",
    description: "A page-wide filter: a query and the active filter chips.",
    axes: [{ name: "Filters", values: ["none", "active"] }],
    build: (v) => F("filter bar", { dir: "h", w: 1120, gap: 16, cross: "center" }, [
      I("Input", { variant: { State: "Default", Content: "Placeholder" }, props: { Value: "Filter cards", "Show icon": true }, w: v.Filters === "active" ? 320 : "fill" }),
      ...(v.Filters === "active" ? [
        F("chips", { dir: "h", w: "fill", gap: 8, cross: "center" }, [I("Chip", { variant: { State: "Active" }, props: { Label: "Tag: urgent" }, name: "chip 1" }), I("Chip", { variant: { State: "Active" }, props: { Label: "Assignee: Ava Park" }, name: "chip 2" })]),
        btn("Clear filters", "ghost", "sm"),
      ] : []),
    ]),
    anatomy: ["query: Input with a search glyph", "chips: active filters (Chip)", "clear: Button ghost sm"],
  });

  // ---- widgets --------------------------------------------------------------------------------------
  defs.push({
    name: "Metric Widget", level: "pattern", group: "Widgets", source: "derived: Text, Icon tile, Delta",
    description: "A key figure with its change against the previous period.",
    axes: [{ name: "Trend", values: ["up", "down", "flat"] }, { name: "Tone", values: ["positive", "critical", "neutral"] }],
    when: (v) => (v.Trend === "flat") === (v.Tone === "neutral"),
    build: (v) => card("metric widget", 256, [
      F("head", { dir: "h", w: "fill", main: "space-between", cross: "center" }, [ntext("metric title", "Revenue", "span", "muted"), F("mark", { dir: "h", w: 32, h: 32, radius: "md", fill: "muted", main: "center", cross: "center" }, [{ ...G("DollarSign", 16, "muted-foreground"), name: "metric icon" }])]),
      ntext("metric value", "$48,240", "h3"),
      F("change", { dir: "h", w: "fill", gap: 8, crossGap: 8, wrap: true, cross: "center" }, [I("Delta", { variant: { Trend: v.Trend!, Tone: v.Tone! }, props: { Value: "+18.4%" }, name: "delta" }), ntext("period", "vs last month", "small", "muted")]),
    ], 8),
    anatomy: ["head: title + glyph tile", "value: Text h3", "change: Delta + period"],
  });

  defs.push({
    name: "Status Breakdown Widget", level: "pattern", group: "Widgets", source: "derived: a stacked bar and Legend Item rows",
    description: "How many records sit in each status, as a stacked bar and a legend.",
    build: () => card("status breakdown widget", 352, [
      head("Orders by status", ntext("total", "10 total", "small", "muted")),
      F("bar", { dir: "h", w: "fill", h: 8, radius: "full", clip: true }, ([["chart-5", 64], ["chart-1", 88], ["chart-3", 88], ["chart-2", 64]] as const).map(([c, w], i) => F("segment " + (i + 1), { dir: "h", w, h: 8, fill: c }))),
      F("legend", { dir: "v", w: "fill", gap: 8 }, BOARD.map((b) => I("Legend Item", { variant: { Color: b.color }, props: { Label: b.label, Count: String(b.cards.length), Share: b.cards.length * 10 + "%" }, w: "fill", name: b.label }))),
    ]),
    anatomy: ["head: title + total", "bar: one segment per status", "legend: Legend Item per status"],
    derived: ["The segment widths are rounded to the 8 px grid, so the bar shows the shares approximately."],
  });

  defs.push({
    name: "Deadlines Widget", level: "pattern", group: "Widgets", source: "derived: Deadline Item rows",
    description: "Upcoming due dates, the overdue ones first.",
    build: () => card("deadlines widget", 352, [
      head("Deadlines", ntext("overdue", "1 overdue", "small", "muted")),
      F("items", { dir: "v", w: "fill", gap: 8 }, ([["overdue", "Supplier contract renewal", "2 d overdue"], ["today", "Ship holiday orders", "Today"], ["soon", "Submit VAT report", "In 2 d"], ["later", "Year-end inventory", "Dec 30"]] as const)
        .map(([u, t, d]) => I("Deadline Item", { variant: { Urgency: u }, props: { Title: t, Due: d }, w: "fill", name: t }))),
    ]),
    anatomy: ["head: title + overdue count", "items: Deadline Item"],
  });

  defs.push({
    name: "Progress Widget", level: "pattern", group: "Widgets", source: "derived: Text, Progress Item",
    description: "Progress toward a goal.",
    build: () => card("progress widget", 352, [
      head("Quarterly revenue"),
      F("figure", { dir: "h", gap: 8, cross: "max" }, [ntext("value", "$86,600", "h3"), ntext("goal", "of $120,000", "span", "muted")]),
      I("Progress Item", { variant: { Tone: "info", Value: "72" }, props: { Label: "72% of goal", "Value text": "$33,400 to go" }, w: "fill", name: "progress" }),
    ]),
    anatomy: ["head: title", "figure: current value + goal", "progress: Progress Item"],
  });

  defs.push({
    name: "Note Widget", level: "pattern", group: "Widgets", source: "derived: Icon, Text",
    description: "A pinned note for the team.",
    build: () => card("note widget", 352, [
      F("head", { dir: "h", w: "fill", gap: 8, cross: "center" }, [G("Pin", 16, "muted-foreground"), ntext("title", "Shift handover", "p")]),
      ntext("body", "Courier pickup moved to 16:00. Check the two returns at the front desk before closing.", "span", "muted", "fill"),
    ], 8),
    anatomy: ["head: pin glyph + title", "body: Text"],
  });

  defs.push({
    name: "Activity Feed Widget", level: "pattern", group: "Widgets", source: "derived: Activity Item rows, Link",
    description: "The latest events, newest first.",
    build: () => card("activity feed widget", 736, [
      head("Recent activity", link("View all")),
      F("items", { dir: "v", w: "fill", gap: 0 }, ([["AP", "Moved #1042 to In progress", "Ava Park", "8 min ago"], ["KM", "Approved a refund for #1043", "Kai Morgan", "34 min ago"], ["LC", "Added customer Northwind", "Liam Chen", "1 h ago"], ["NE", "Closed ticket #88", "Noah Ellis", "2 h ago"], ["NP", "Imported 24 products", "Nora Patel", "Yesterday"]] as const)
        .map(([i, t, a, time]) => I("Activity Item", { props: { Initials: i, Title: t, Actor: a, Time: time }, w: "fill", name: t }))),
    ], 8),
    anatomy: ["head: title + View all", "items: Activity Item"],
  });

  defs.push({
    name: "Quick Actions Widget", level: "pattern", group: "Widgets", source: "derived: Quick Action tiles",
    description: "Shortcuts to the most common tasks.",
    build: () => {
      const qa = (l: string, i: string) => I("Quick Action", { variant: { State: "Default" }, props: { Label: l, Icon: swap(i) }, w: "fill", name: l });
      return card("quick actions widget", 352, [
        head("Quick actions"),
        F("row 1", { dir: "h", w: "fill", gap: 16 }, [qa("New order", "Plus"), qa("Schedule", "CalendarPlus")]),
        F("row 2", { dir: "h", w: "fill", gap: 16 }, [qa("Send invoice", "Send"), qa("Export", "Download")]),
      ]);
    },
    anatomy: ["head: title", "rows: two Quick Action tiles each"],
  });

  // ---- views ----------------------------------------------------------------------------------------
  defs.push({
    name: "Kanban Board", level: "pattern", group: "Views", source: "derived: Status Dot, Badge, Kanban Card",
    description: "Records in status columns; a column shows its count and its work-in-progress limit.",
    build: () => F("kanban board", { dir: "h", w: 1120, gap: 32 }, BOARD.map((col) => F("column " + col.id, { dir: "v", w: 256, pad: 8, gap: 8, radius: "xl", fill: { token: "muted", alpha: 0.5 } }, [
      F("head", { dir: "h", w: "fill", h: 32, pad: [0, 8], gap: 8, cross: "center" }, [
        I("Status Dot", { variant: { Color: col.color } }), ntext("title", col.label, "span"), F("spacer", { dir: "h", w: "fill", h: 8 }),
        I("Badge", { variant: { Variant: col.limit && col.cards.length >= col.limit ? "destructive" : "outline" }, props: { Label: col.limit ? col.cards.length + " / " + col.limit : String(col.cards.length) }, name: "count" }),
      ]),
      ...col.cards.map((c) => I("Kanban Card", { variant: { Tag: c[2]!, State: c[0] === "Pack order #1042" ? "Selected" : "Default" }, props: { Title: c[0]!, Field: c[1]!, Due: c[3] || "No date", "Show due": !!c[3], Initials: c[4]!, ...(c[5] ? { "Tag label": c[5] } : {}) }, w: "fill", name: c[0]! })),
    ]))),
    anatomy: ["column: tinted lane", "head: Status Dot, title, count Badge (destructive at the limit)", "cards: Kanban Card"],
  });

  defs.push({
    name: "Calendar", level: "pattern", group: "Views", source: "derived: Button, Tabs, Text, Day Number, Calendar Event, Event Block",
    description: "A month grid, a week or a day on an hour grid, with a period toolbar.",
    axes: [{ name: "Mode", values: ["month", "week", "day"] }],
    build: (v) => {
      if (v.Mode === "month") {
        const cell = ([d, out]: [number, boolean], col: number, row: number) => {
          const ev = out ? [] : MONTH_EVENTS[d] ?? [];
          return F("cell " + (row * 7 + col + 1), { dir: "v", w: 160, h: 128, pad: 8, gap: 0, stroke: "border", sides: [row ? 1 : 0, 0, 0, col ? 1 : 0], fill: out ? { token: "muted", alpha: 0.5 } : undefined }, [
            I("Day Number", { variant: { State: out ? "Outside" : d === 17 ? "Today" : "Default" }, props: { Day: String(d) }, name: "day" }),
            ...ev.slice(0, 3).map((e, i) => I("Calendar Event", { variant: { Color: e[0], Kind: e[3] }, props: { Time: e[1], Title: e[2] }, w: "fill", name: "event " + (i + 1) })),
            ...(ev.length > 3 ? [ntext("more", "+" + (ev.length - 3) + " more", "small", "muted")] : []),
          ]);
        };
        return F("calendar", { dir: "v", w: 1120, gap: 16 }, [
          toolbar("month", false),
          F("grid", { dir: "v", w: "fill", radius: "xl", stroke: "border", clip: true }, [
            F("weekdays", { dir: "h", w: "fill", fill: "muted" }, DAYS.map((d) => F(d, { dir: "h", w: 160, h: 32, pad: [0, 8], cross: "center" }, [ntext("label", d, "small", "muted")]))),
            ...MONTH.map((wk, r) => F("week " + (r + 1), { dir: "h", w: "fill" }, wk.map((c, i) => cell(c, i, r)))),
          ]),
        ]);
      }
      const week = v.Mode === "week";
      const days = week ? [0, 1, 2, 3, 4, 5, 6] : [3];
      // a phone shows one day: 56 + 280 = 336 px, the 8 px grid inside the 343 px content (the rest stays empty)
      const colW = week ? COL : 280;
      const header = F("header", { dir: "h", w: "fill", stroke: "border", sides: [0, 0, 1, 0] }, [
        F("corner", { dir: "h", w: HOURS_W, h: 48 }),
        ...days.map((d) => F("head " + DAYS[d], { dir: "h", w: colW, h: 48, pad: [0, 8], gap: 8, cross: "center", fill: d === 3 ? "accent" : undefined }, [ntext("weekday", DAYS[d]!, "small", "muted"), ntext("date", String(14 + d), "span")])),
      ]);
      const allDay = F("all day", { dir: "h", w: "fill", h: 56, stroke: "border", sides: [0, 0, 1, 0] }, [
        F("label", { dir: "h", w: HOURS_W, h: 56, pad: [0, 8], cross: "center" }, [ntext("label", "All day", "small", "muted")]),
        F("lanes", { dir: "none", w: colW * days.length, h: 56 }, week
          ? [{ ...I("Calendar Event", { variant: { Color: "chart-2", Kind: "all-day" }, props: { Title: "Winter sale" }, w: COL * 5 - 8, name: "Winter sale" }), x: 4, y: 4 },
             { ...I("Calendar Event", { variant: { Color: "chart-3", Kind: "all-day" }, props: { Title: "Stock audit" }, w: COL - 8, name: "Stock audit" }), x: COL * 3 + 4, y: 28 }]
          : [{ ...I("Calendar Event", { variant: { Color: "chart-2", Kind: "all-day" }, props: { Title: "Winter sale" }, w: 272, name: "Winter sale" }), x: 4, y: 4 },
             { ...I("Calendar Event", { variant: { Color: "chart-3", Kind: "all-day" }, props: { Title: "Stock audit" }, w: 272, name: "Stock audit" }), x: 4, y: 28 }]),
      ]);
      const body = F("body", { dir: "h", w: "fill" }, [hourColumn(), ...days.map((d) => dayColumn(d, colW, WEEK_EVENTS))]);
      return F("calendar", { dir: "v", w: week ? 1120 : HOURS_W + colW, gap: 16 }, [toolbar(v.Mode!, !week), F("grid", { dir: "v", w: "fill", radius: "xl", stroke: "border", clip: true }, [header, allDay, body])]);
    },
    anatomy: ["toolbar: previous / next / Today (Button), period (Text), mode (Tabs)", "month: 7 x 5 cells with Day Number and Calendar Event", "week / day: hour column and day columns with Event Block (48 px an hour)"],
  });

  return defs;
}
