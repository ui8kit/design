// Screens of the cabinet file: widgets, the Kanban board and the calendar. Layout frames and instances only;
// texts are set with overrides of named layers (ov).
import { F, I, type FNode } from "../core/node";
import { btn, ntext, ov, swapGlyph } from "../core/compose";
import { screenRoot, type ScreenDef } from "./index";

// the page header of a view: Text and Button instances in a layout frame (as the Page Header pattern draws it)
const header = (title: string, subtitle: string, a: string, b: string) => F("page header", { dir: "h", w: "fill", gap: 16, main: "space-between", cross: "center" }, [
  F("titles", { dir: "v", gap: 8 }, [ntext("title", title, "h3"), ntext("subtitle", subtitle, "span", "muted")]),
  F("actions", { dir: "h", gap: 8 }, [btn(a, "outline", "default", undefined, "Download"), btn(b, "default", "default", undefined, "Plus")]),
]);
const shell = (name: string, active: string, page: string, h: number, content: FNode[]) => screenRoot(name, "desktop", "background", { dir: "h", h }, [
  I("Cabinet Sidebar", { variant: { Active: active }, h: "fill" }),
  F("main", { dir: "v", w: "fill", h: "fill" }, [
    I("Nav Bar", { variant: { Viewport: "desktop" }, w: "fill", overrides: [ov("Breadcrumb", { Current: page })] }),
    F("content", { dir: "v", w: "fill", pad: 32, gap: 32 }, content),
  ]),
]);
const phone = (name: string, page: string, content: FNode[]) => screenRoot(name, "mobile", "background", { dir: "v", h: "hug" }, [
  I("Nav Bar", { variant: { Viewport: "mobile" }, w: "fill", overrides: [ov("Dashboard", { Text: page })] }),
  F("content", { dir: "v", w: "fill", pad: 16, gap: 16 }, content),
]);

const METRICS: Array<[string, string, string, string, string, string, string]> = [
  ["Revenue", "$48,240", "+18.4%", "vs last month", "up", "positive", "DollarSign"],
  ["Open orders", "128", "-9.9%", "vs last week", "down", "critical", "ShoppingBag"],
  ["Refund rate", "2.1%", "+16.7%", "vs last month", "up", "critical", "Activity"],
  ["Customers", "3,692", "0.0%", "no change", "flat", "neutral", "Users"],
];
const metric = (m: (typeof METRICS)[number]) => I("Metric Widget", {
  variant: { Trend: m[4], Tone: m[5] }, w: "fill", name: m[0],
  overrides: [ov("metric title", { Text: m[0] }), ov("metric value", { Text: m[1] }), ov("delta", { Value: m[2] }), ov("period", { Text: m[3] }), ...swapGlyph(["head", "mark", "metric icon"], m[6], 16, "muted-foreground")],
});
const empty = () => I("Empty State", { w: "fill", overrides: [ov("title", { Text: "No returns today" }), ov("description", { Text: "Returned items will appear here." }), { name: "button Clear filters", props: { visible: false } }, ...swapGlyph(["mark", "empty icon"], "Inbox", 24, "muted-foreground")] });

export const CABINET_SCREENS: ScreenDef[] = [
  { name: "Cabinet", template: "Cabinet Shell", viewport: "desktop", build: () => shell("Cabinet", "cabinet", "Cabinet", 1280, [
    header("Operations", "Orders, deliveries and team work at a glance", "Export", "New order"),
    F("metrics", { dir: "h", w: "fill", gap: 32 }, METRICS.map(metric)),
    F("row 2", { dir: "h", w: "fill", gap: 32 }, [
      I("Status Breakdown Widget", { w: "fill" }), I("Deadlines Widget", { w: "fill" }),
      F("column 3", { dir: "v", w: "fill", gap: 32 }, [I("Progress Widget", { w: "fill" }), I("Note Widget", { w: "fill" })]),
    ]),
    F("row 3", { dir: "h", w: "fill", gap: 32 }, [I("Activity Feed Widget", { w: "fill" }), F("column 3", { dir: "v", w: 352, gap: 32 }, [I("Quick Actions Widget", { w: "fill" }), empty()])]),
  ]) },
  { name: "Cabinet", template: "Cabinet Shell", viewport: "mobile", build: () => phone("Cabinet", "Cabinet", [
    ntext("title", "Operations", "h3"),
    F("metrics 1", { dir: "h", w: "fill", gap: 16 }, METRICS.slice(0, 2).map(metric)),
    F("metrics 2", { dir: "h", w: "fill", gap: 16 }, METRICS.slice(2).map(metric)),
    I("Progress Widget", { w: "fill" }), I("Status Breakdown Widget", { w: "fill" }), I("Deadlines Widget", { w: "fill" }),
    I("Activity Feed Widget", { w: "fill" }), I("Quick Actions Widget", { w: "fill" }), I("Note Widget", { w: "fill" }),
  ]) },
  { name: "Board", template: "Cabinet Shell", viewport: "desktop", build: () => shell("Board", "board", "Board", 1024, [
    header("Orders board", "Drag a card to another column, or select it and click a column", "Export", "New card"),
    I("Filter Bar", { variant: { Filters: "active" }, w: "fill" }),
    I("Kanban Board", { w: "fill" }),
  ]) },
  { name: "Calendar month", template: "Cabinet Shell", viewport: "desktop", build: () => shell("Calendar month", "calendar", "Calendar", 1024, [
    header("Schedule", "Deliveries, meetings and shop events", "Export", "New event"),
    I("Calendar", { variant: { Mode: "month" }, w: "fill" }),
  ]) },
  { name: "Calendar week", template: "Cabinet Shell", viewport: "desktop", build: () => shell("Calendar week", "calendar", "Calendar", 1024, [
    header("Schedule", "Deliveries, meetings and shop events", "Export", "New event"),
    I("Calendar", { variant: { Mode: "week" }, w: "fill" }),
  ]) },
  { name: "Calendar day", template: "Cabinet Shell", viewport: "mobile", build: () => phone("Calendar day", "Calendar", [
    ntext("title", "Schedule", "h3"),
    I("Calendar", { variant: { Mode: "day" } }),
  ]) },
];
