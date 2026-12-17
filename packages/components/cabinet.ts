// Level 2, Components for cabinet widgets and views (Kanban, calendar). Same rules as index.ts:
// primitives and token-bound anatomy layers only, every size on the 8 px grid (4 px inside small elements).
import type { ComponentDef } from "../core/kit";
import { F, G, I, T } from "../core/node";
import { GLYPHS } from "../primitives";

const M = "muted-foreground";
/** semantic emphasis on existing colour tokens: the skin decides the hue */
export const TONE: Record<string, string> = { neutral: M, info: "chart-1", positive: "chart-2", warning: "chart-3", critical: "destructive" };
export const TONES = Object.keys(TONE);
/** status colours of options (Kanban columns, legends, events) */
export const COLORS = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "destructive", "muted-foreground"];
const initials = (s: string) => F("initials", { dir: "h", w: 32, h: 32, radius: "full", fill: "muted", main: "center", cross: "center" }, [T(s, "initials", { size: "xs", weight: "medium", color: M, ref: "initials" })]);

export function cabinetComponents(): ComponentDef[] {
  return [
    {
      name: "Brand", level: "component", group: "Navigation", source: "derived: a glyph tile and a name",
      description: "The product mark at the top of a sidebar.",
      properties: [{ name: "Name", type: "text", ref: "name", default: "Northstar" }, { name: "Icon", type: "instanceSwap", ref: "icon", default: "Icon/Layers", preferred: GLYPHS }],
      build: () => F("brand", { dir: "h", h: 40, gap: 8, cross: "center" }, [
        F("mark", { dir: "h", w: 32, h: 32, radius: "lg", fill: "sidebar-primary", main: "center", cross: "center" }, [G("Layers", 16, "sidebar-primary-foreground", "icon")]),
        T("Northstar", "name", { size: "sm", weight: "semibold", color: "sidebar-foreground", ref: "name" }),
      ]),
      anatomy: ["mark: glyph on sidebar-primary (Icon)", "name: text (Name)"],
    },
    {
      name: "Delta", level: "component", group: "Data display", source: "derived: change pill with a trend glyph",
      description: "A change between two periods: a trend glyph and a value, coloured by whether the change is good news.",
      axes: [{ name: "Trend", values: ["up", "down", "flat"] }, { name: "Tone", values: ["positive", "critical", "neutral"] }],
      when: (v) => (v.Trend === "flat") === (v.Tone === "neutral"),
      properties: [{ name: "Value", type: "text", ref: "value", default: "+18.4%" }],
      build: (v) => {
        const c = TONE[v.Tone!]!;
        return F("delta", { dir: "h", h: 24, pad: [0, 8], gap: 4, radius: "full", fill: { token: c, alpha: 0.12 }, cross: "center" }, [
          G(v.Trend === "up" ? "TrendingUp" : v.Trend === "down" ? "TrendingDown" : "Minus", 12, c),
          T("+18.4%", "value", { size: "xs", weight: "medium", color: c, ref: "value" }),
        ]);
      },
      anatomy: ["pill: tone at 12 % on its token", "glyph: trending-up, trending-down or minus", "value: text (Value)"],
      derived: ["A rise is good news for revenue and bad news for a refund rate: Tone is set by the use, not by Trend."],
    },
    {
      name: "Chip", level: "component", group: "Forms", source: "derived: filter chip (outline pill with a remove glyph)",
      description: "An active filter or a choice, with an optional remove glyph.",
      axes: [{ name: "State", values: ["Default", "Active"] }],
      properties: [{ name: "Label", type: "text", ref: "label", default: "Urgent" }, { name: "Removable", type: "boolean", ref: "remove", default: true }],
      build: (v) => {
        const on = v.State === "Active";
        return F("chip", { dir: "h", h: 24, pad: [0, 8], gap: 4, radius: "full", cross: "center", fill: on ? "accent" : undefined, stroke: on ? undefined : "border" }, [
          T("Urgent", "label", { size: "xs", weight: "medium", color: on ? "accent-foreground" : "foreground", ref: "label" }),
          G("X", 12, on ? "accent-foreground" : M, "remove"),
        ]);
      },
      anatomy: ["pill: outline, or accent when Active", "label: text (Label)", "remove: x glyph (Removable)"],
    },
    {
      name: "Status Dot", level: "component", group: "Data display", source: "derived: an 8 px colour mark",
      description: "The colour of a status, a column or an event.",
      axes: [{ name: "Color", values: COLORS }], columns: 7,
      build: (v) => F("status dot", { dir: "h", w: 8, h: 8, radius: "full", fill: v.Color! }),
      anatomy: ["dot: a circle on a chart or status token"],
    },
    {
      name: "Progress Item", level: "component", group: "Feedback", source: "derived: label, value and a toned bar (shadcn progress)",
      description: "A labelled progress bar toward a goal.",
      axes: [{ name: "Tone", values: ["info", "positive", "warning", "critical"] }, { name: "Value", values: ["25", "50", "72", "100"] }],
      properties: [{ name: "Label", type: "text", ref: "label", default: "72% of goal" }, { name: "Value text", type: "text", ref: "value", default: "$86,600" }],
      build: (v) => {
        const c = TONE[v.Tone!]!;
        const w = (320 * Number(v.Value)) / 100;
        return F("progress item", { dir: "v", w: 320, gap: 8 }, [
          F("head", { dir: "h", w: "fill", main: "space-between", cross: "center" }, [T("72% of goal", "label", { size: "sm", color: M, ref: "label" }), T("$86,600", "value", { size: "sm", weight: "medium", ref: "value" })]),
          F("track", { dir: "h", w: "fill", h: 8, radius: "full", fill: { token: c, alpha: 0.2 }, clip: true }, [F("indicator", { dir: "h", w: Math.round(w / 8) * 8, h: 8, radius: "full", fill: c })]),
        ]);
      },
      anatomy: ["head: label + value", "track: tone at 20 %", "indicator: tone, width = value (rounded to 8 px)"],
    },
    {
      name: "Legend Item", level: "component", group: "Data display", source: "derived: a status share row",
      description: "One status of a breakdown: its colour, label, count and share.",
      axes: [{ name: "Color", values: COLORS.slice(0, 5) }], columns: 5,
      properties: [{ name: "Label", type: "text", ref: "label", default: "In progress" }, { name: "Count", type: "text", ref: "count", default: "3" }, { name: "Share", type: "text", ref: "share", default: "30%" }],
      build: (v) => F("legend item", { dir: "h", w: 304, h: 24, gap: 8, cross: "center" }, [
        F("dot", { dir: "h", w: 8, h: 8, radius: "full", fill: v.Color! }),
        T("In progress", "label", { size: "sm", w: "fill", ref: "label" }),
        T("3", "count", { size: "sm", weight: "medium", ref: "count" }),
        T("30%", "share", { size: "sm", color: M, ref: "share", w: 40, align: "right" }),
      ]),
      anatomy: ["dot: status colour", "label", "count", "share"],
    },
    {
      name: "Activity Item", level: "component", group: "Data display", source: "derived: an event of an activity feed",
      description: "Who did what, and how long ago.",
      properties: [{ name: "Initials", type: "text", ref: "initials", default: "AP" }, { name: "Title", type: "text", ref: "title", default: "Moved #1042 to In progress" }, { name: "Actor", type: "text", ref: "actor", default: "Ava Park" }, { name: "Time", type: "text", ref: "time", default: "8 min ago" }],
      build: () => F("activity item", { dir: "h", w: 640, h: 48, gap: 16, cross: "center" }, [
        initials("AP"),
        F("texts", { dir: "v", w: "fill" }, [T("Moved #1042 to In progress", "title", { size: "sm", weight: "medium", w: "fill", ref: "title" }), T("Ava Park", "actor", { size: "xs", color: M, ref: "actor" })]),
        T("8 min ago", "time", { size: "xs", color: M, ref: "time" }),
      ]),
      anatomy: ["initials: muted circle", "title + actor", "time: relative"],
    },
    {
      name: "Deadline Item", level: "component", group: "Data display", source: "derived: a due item coloured by urgency",
      description: "A task with its due label; the colour follows the urgency.",
      axes: [{ name: "Urgency", values: ["overdue", "today", "soon", "later"] }],
      properties: [{ name: "Title", type: "text", ref: "title", default: "Supplier contract renewal" }, { name: "Due", type: "text", ref: "due", default: "2 d overdue" }],
      build: (v) => {
        const c = { overdue: "destructive", today: "chart-3", soon: "chart-1", later: M }[v.Urgency!]!;
        return F("deadline item", { dir: "h", w: 304, h: 40, pad: [0, 0, 0, 16], gap: 8, cross: "center", stroke: c, sides: [0, 0, 0, 4] }, [
          T("Supplier contract renewal", "title", { size: "sm", w: "fill", ref: "title", maxLines: 1 }),
          T("2 d overdue", "due", { size: "xs", weight: "medium", color: v.Urgency === "later" ? M : c, ref: "due" }),
        ]);
      },
      anatomy: ["row: a 4 px leading border in the urgency colour (a stroke, so it takes no layout space)", "title", "due label"],
    },
    {
      name: "Quick Action", level: "component", group: "Actions", source: "derived: an outline tile with a glyph (shadcn button outline)",
      description: "A one-click shortcut on a cabinet.",
      axes: [{ name: "State", values: ["Default", "Hover"] }],
      properties: [{ name: "Label", type: "text", ref: "label", default: "New order" }, { name: "Icon", type: "instanceSwap", ref: "icon", default: "Icon/Plus", preferred: GLYPHS }],
      build: (v) => F("quick action", { dir: "v", w: 144, h: 88, pad: 16, gap: 8, main: "center", cross: "center", radius: "lg", stroke: "border", fill: v.State === "Hover" ? "accent" : "background" }, [
        G("Plus", 20, "foreground", "icon"), T("New order", "label", { size: "sm", weight: "medium", ref: "label" }),
      ]),
      anatomy: ["tile: outline, accent on hover", "icon (Icon)", "label (Label)"],
    },
    {
      name: "Kanban Card", level: "component", group: "Views", source: "derived: a card of a Kanban column",
      description: "A record on a board: title, a field, an optional tag, the due date and the assignee.",
      axes: [{ name: "Tag", values: ["none", "info", "warning", "critical"] }, { name: "State", values: ["Default", "Selected"] }],
      properties: [
        { name: "Title", type: "text", ref: "title", default: "Pack order #1042" }, { name: "Field", type: "text", ref: "field", default: "Olivia Reed" },
        { name: "Tag label", type: "text", ref: "tag", default: "urgent" }, { name: "Due", type: "text", ref: "due", default: "Today" },
        { name: "Show due", type: "boolean", ref: "due-show", default: true }, { name: "Initials", type: "text", ref: "initials", default: "AP" },
      ],
      build: (v) => {
        const c = TONE[v.Tag!] ?? M;
        return F("kanban card", { dir: "v", w: 240, pad: 16, gap: 8, radius: "lg", fill: "card", stroke: v.State === "Selected" ? "ring" : "border", effect: v.State === "Selected" ? "ring/focus" : "shadow-xs" }, [
          T("Pack order #1042", "title", { size: "sm", weight: "medium", w: "fill", ref: "title" }),
          T("Olivia Reed", "field", { size: "xs", color: M, ref: "field" }),
          ...(v.Tag === "none" ? [] : [F("tag", { dir: "h", h: 24, pad: [0, 8], radius: "full", cross: "center", fill: { token: c, alpha: 0.12 } }, [T("urgent", "tag", { size: "xs", weight: "medium", color: c, ref: "tag" })])]),
          F("footer", { dir: "h", w: "fill", gap: 8, cross: "center" }, [
            F("due", { dir: "h", gap: 8, cross: "center", ref: "due-show" }, [G("Clock", 12, M), T("Today", "due", { size: "xs", color: M, ref: "due" })]),
            F("spacer", { dir: "h", w: "fill", h: 8 }),
            initials("AP"),
          ]),
        ]);
      },
      anatomy: ["title", "field: the first card field", "tag: toned pill (Tag)", "footer: due date (Show due) and the assignee's initials"],
    },
    {
      name: "Calendar Event", level: "component", group: "Views", source: "derived: an event line of a month cell",
      description: "One event in a month cell: its colour, start time and title.",
      axes: [{ name: "Color", values: COLORS.slice(0, 6) }, { name: "Kind", values: ["timed", "all-day"] }],
      properties: [{ name: "Time", type: "text", ref: "time", default: "10:00" }, { name: "Title", type: "text", ref: "title", default: "Inventory sync" }],
      build: (v) => v.Kind === "all-day"
        ? F("calendar event", { dir: "h", w: 144, h: 24, pad: [0, 8], radius: "sm", cross: "center", fill: { token: v.Color!, alpha: 0.16 } }, [T("Winter sale", "title", { size: "xs", weight: "medium", w: "fill", ref: "title", maxLines: 1 })])
        : F("calendar event", { dir: "h", w: 144, h: 24, gap: 8, cross: "center" }, [
            F("dot", { dir: "h", w: 8, h: 8, radius: "full", fill: v.Color! }),
            T("10:00", "time", { size: "xs", color: M, ref: "time" }),
            T("Inventory sync", "title", { size: "xs", weight: "medium", w: "fill", ref: "title", maxLines: 1 }),
          ]),
      anatomy: ["timed: colour dot, time, title", "all-day: a tinted bar with the title"],
    },
    {
      name: "Event Block", level: "component", group: "Views", source: "derived: a timed event of a week or day grid",
      description: "A timed event placed on the hour grid; its height is the duration (48 px an hour). Short events (half an hour) use one line.",
      axes: [{ name: "Color", values: COLORS.slice(0, 6) }, { name: "Length", values: ["long", "short"] }], columns: 2,
      properties: [{ name: "Title", type: "text", ref: "title", default: "Weekly planning" }, { name: "Time", type: "text", ref: "time", default: "10:00 - 11:00" }],
      build: (v) => v.Length === "short"
        ? F("event block", { dir: "h", w: 144, h: 24, pad: [0, 8], gap: 8, cross: "center", radius: "md", fill: { token: v.Color!, alpha: 0.16 }, stroke: v.Color!, sides: [0, 0, 0, 4], clip: true }, [
            T("Team standup", "title", { size: "xs", weight: "medium", w: "fill", ref: "title", maxLines: 1 }), T("09:00", "time", { size: "xs", color: M, ref: "time" }),
          ])
        : F("event block", { dir: "h", w: 144, h: 48, radius: "md", fill: { token: v.Color!, alpha: 0.16 }, stroke: v.Color!, sides: [0, 0, 0, 4], clip: true }, [
            F("texts", { dir: "v", w: "fill", pad: 8 }, [T("Weekly planning", "title", { size: "xs", weight: "medium", w: "fill", ref: "title", maxLines: 1 }), T("10:00 - 11:00", "time", { size: "xs", color: M, ref: "time" })]),
          ]),
      anatomy: ["block: tinted, clipped, with a 4 px leading border in the event colour", "long: title over time", "short: title and time on one 24 px line"],
    },
    {
      name: "Day Number", level: "component", group: "Views", source: "derived: the date mark of a calendar cell",
      description: "The day of the month; today is filled.",
      axes: [{ name: "State", values: ["Default", "Today", "Outside"] }],
      properties: [{ name: "Day", type: "text", ref: "day", default: "17" }],
      build: (v) => F("day number", { dir: "h", w: 24, h: 24, radius: "full", main: "center", cross: "center", fill: v.State === "Today" ? "primary" : undefined }, [
        T("17", "day", { size: "xs", weight: "medium", color: v.State === "Today" ? "primary-foreground" : v.State === "Outside" ? M : "foreground", ref: "day" }),
      ]),
      anatomy: ["mark: a 24 px circle, primary when Today", "day: text (Day)"],
    },
  ];
}
