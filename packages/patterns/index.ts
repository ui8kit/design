// Level 3, Patterns (organisms): sections built from components (molecules) and primitives (atoms).
import type { ComponentDef } from "../core/kit";
import { F, G, I, T, type FNode } from "../core/node";
import { ntext } from "../core/compose";

const swap = (icon: string) => "@component:Icon/" + icon;
const iconBtn = (icon: string, variant = "ghost") => I("Button", { variant: { Variant: variant, Size: "icon", State: "Default" }, props: { Icon: swap(icon) }, name: "button " + icon });
const btn = (label: string, variant = "default", size = "default", w?: "fill") => I("Button", { variant: { Variant: variant, Size: size, State: "Default" }, props: { Label: label }, name: "button " + label, w });
const text = (t: string, tag = "span", tone = "default", w?: "fill") => I("Text", { variant: { Tag: tag, Tone: tone, Width: w ? "fill" : "hug" }, props: { Text: t }, name: t.slice(0, 24), w });

export const ROWS = [
  ["Olivia Martin", "Paid", "olivia@example.com", "$1,999.00"],
  ["Jackson Lee", "Pending", "jackson@example.com", "$39.00"],
  ["Isabella Nguyen", "Paid", "isabella@example.com", "$299.00"],
  ["William Kim", "Failed", "will@example.com", "$99.00"],
  ["Sofia Davis", "Paid", "sofia@example.com", "$450.00"],
];
const badgeOf = (s: string) => (s === "Paid" ? "secondary" : s === "Failed" ? "destructive" : "outline");

export function patterns(): ComponentDef[] {
  const defs: ComponentDef[] = [];

  defs.push({
    name: "Nav Bar", level: "pattern", group: "Navigation", source: "shadcn dashboard-01 site header: Button, Separator, Breadcrumb, Input, Avatar",
    description: "The top bar of an app: sidebar toggle, breadcrumb, search and account.",
    axes: [{ name: "Viewport", values: ["desktop", "mobile"] }],
    build: (v) => v.Viewport === "desktop"
      ? F("nav bar", { dir: "h", w: 1184, h: 56, pad: [0, 24], gap: 16, cross: "center", fill: "background", stroke: "border", sides: [0, 0, 1, 0] }, [
          iconBtn("PanelLeft"), I("Separator", { variant: { Orientation: "vertical" }, h: 16 }),
          I("Breadcrumb", { variant: { Depth: "2" }, props: { Current: "Dashboard" } }),
          F("spacer", { dir: "h", w: "fill", h: 8 }),
          I("Input", { variant: { State: "Default", Content: "Placeholder" }, props: { Value: "Search...", "Show icon": true }, w: 256 }),
          iconBtn("Bell"), I("Avatar", { variant: { Size: "default" } }),
        ])
      : F("nav bar", { dir: "h", w: 375, h: 56, pad: [0, 16], gap: 8, cross: "center", fill: "background", stroke: "border", sides: [0, 0, 1, 0] }, [
          iconBtn("Menu"), text("Dashboard", "span", "default"), F("spacer", { dir: "h", w: "fill", h: 8 }), iconBtn("Search"), I("Avatar", { variant: { Size: "sm" } }),
        ]),
    anatomy: ["toggle: Button icon", "breadcrumb: Breadcrumb", "search: Input with icon", "account: Avatar"],
  });

  defs.push({
    name: "Sidebar", level: "pattern", group: "Navigation", source: "shadcn sidebar (sidebar-07): Nav Item, Avatar, Text, Icon",
    description: "The app sidebar: brand, navigation groups and the account row.",
    build: () => {
      const item = (label: string, icon: string, active = false) => I("Nav Item", { variant: { State: active ? "Active" : "Default" }, props: { Label: label, Icon: swap(icon) }, w: "fill", name: label });
      return F("sidebar", { dir: "v", w: 256, h: 896, pad: 8, gap: 8, fill: "sidebar", stroke: "sidebar-border", sides: [0, 1, 0, 0] }, [
        F("header", { dir: "h", w: "fill", pad: 8, gap: 8, cross: "center" }, [
          F("brand", { dir: "h", w: 32, h: 32, radius: "lg", fill: "sidebar-primary", main: "center", cross: "center" }, [G("Layers", 16, "sidebar-primary-foreground")]),
          F("names", { dir: "v", w: "fill" }, [text("Acme Inc.", "span"), text("Enterprise", "small", "muted")]),
        ]),
        F("group platform", { dir: "v", w: "fill", pad: 8, gap: 0 }, [
          text("Platform", "small", "muted"),
          item("Dashboard", "LayoutDashboard", true), item("Inbox", "Inbox"), item("Customers", "Users"), item("Products", "Package"), item("Reports", "ChartColumn"),
        ]),
        F("group account", { dir: "v", w: "fill", pad: 8, gap: 0 }, [text("Account", "small", "muted"), item("Billing", "CreditCard"), item("Settings", "Settings")]),
        F("spacer", { dir: "v", w: "fill", h: "fill" }),
        F("user", { dir: "h", w: "fill", pad: 8, gap: 8, cross: "center" }, [
          I("Avatar", { variant: { Size: "default" } }),
          F("names", { dir: "v", w: "fill" }, [text("Smarty Cab", "span"), text("hello@example.com", "small", "muted")]),
          G("ChevronsUpDown", 16, "sidebar-foreground"),
        ]),
      ]);
    },
    anatomy: ["header: brand mark + names", "groups: Text label + Nav Item", "user: Avatar + names"],
  });

  defs.push({
    name: "Stats Row", level: "pattern", group: "Data display", source: "shadcn dashboard-01 section cards: Stat",
    description: "Four key figures.",
    axes: [{ name: "Viewport", values: ["desktop", "mobile"] }],
    build: (v) => {
      const s = (label: string, value: string, delta: string, trend: string, note: string) => I("Stat", { variant: { Trend: trend }, props: { Label: label, Value: value, Delta: delta, Note: note }, w: "fill", name: label });
      const items = [s("Total revenue", "$1,250.00", "+12.5%", "up", "Trending up this month"), s("New customers", "1,234", "-20%", "down", "Down 20% this period"), s("Active accounts", "45,678", "+12.5%", "up", "Strong user retention"), s("Growth rate", "4.5%", "+4.5%", "up", "Meets growth projections")];
      return v.Viewport === "desktop" ? F("stats", { dir: "h", w: 1120, gap: 16 }, items) : F("stats", { dir: "v", w: 343, gap: 16 }, items);
    },
    anatomy: ["Stat x 4"],
  });

  defs.push({
    name: "Chart Panel", level: "pattern", group: "Data display", source: "shadcn dashboard-01 chart area: Text, Tabs; bars drawn with chart tokens",
    description: "A card with a title, a range switch and a bar chart.",
    axes: [{ name: "Viewport", values: ["desktop", "mobile"] }],
    build: (v) => {
      const desk = v.Viewport === "desktop";
      const heights = [96, 144, 120, 176, 152, 200, 168, 128, 184, 216, 160, 192];
      const bars = (desk ? heights : heights.slice(0, 6)).map((h, i) => F("bar " + (i + 1), { dir: "h", w: "fill", h, radius: "sm", fill: i % 2 ? "chart-2" : "chart-1" }));
      return F("chart panel", { dir: "v", w: desk ? 1120 : 343, pad: 24, gap: 24, fill: "card", stroke: "border", radius: "xl", effect: "shadow-xs" }, [
        F("header", { dir: desk ? "h" : "v", w: "fill", gap: 16, main: "space-between", cross: desk ? "center" : "min" }, [
          F("titles", { dir: "v", gap: 8 }, [text("Total visitors", "h4"), text("Total for the last 3 months", "span", "muted")]),
          I("Tabs", { variant: { Active: "1" }, props: { "Tab 1": "3 months", "Tab 2": "30 days", "Tab 3": "7 days" } }),
        ]),
        F("chart", { dir: "h", w: "fill", h: 216, gap: desk ? 16 : 8, cross: "max", stroke: "border", sides: [0, 0, 1, 0] }, bars),
      ]);
    },
    anatomy: ["header: Text + Tabs", "chart: bars bound to chart-1 / chart-2"],
    derived: ["Charts (recharts in shadcn) are drawn as static bars."],
  });

  defs.push({
    name: "Data Table", level: "pattern", group: "Data display", source: "shadcn data-table: Input, Button, Checkbox, Badge, Text, Pagination",
    description: "A filterable table of records with selection, status and pagination.",
    axes: [{ name: "Viewport", values: ["desktop", "mobile"] }],
    build: (v) => {
      const desk = v.Viewport === "desktop";
      const cell = (w: number | "fill", kids: FNode[], right = false) => F("cell", { dir: "h", w, h: 48, pad: [0, 8], cross: "center", main: right ? "max" : "min" }, kids);
      const head = F("header row", { dir: "h", w: "fill", stroke: "border", sides: [0, 0, 1, 0] }, desk
        ? [cell(40, [I("Checkbox", { variant: { Checked: "false", State: "Default" } })]), cell("fill", [text("Customer", "span")]), cell(120, [text("Status", "span")]), cell(256, [text("Email", "span")]), cell(128, [text("Amount", "span")], true), cell(48, [])]
        : [cell("fill", [text("Customer", "span")]), cell(96, [text("Status", "span")]), cell(96, [text("Amount", "span")], true)]);
      const rows = ROWS.map((r, i) => F("row " + (i + 1), { dir: "h", w: "fill", stroke: "border", sides: [0, 0, i === ROWS.length - 1 ? 0 : 1, 0] }, desk
        ? [cell(40, [I("Checkbox", { variant: { Checked: i === 1 ? "true" : "false", State: "Default" } })]), cell("fill", [text(r[0]!, "span")]), cell(120, [I("Badge", { variant: { Variant: badgeOf(r[1]!) }, props: { Label: r[1]! } })]), cell(256, [text(r[2]!, "span", "muted")]), cell(128, [text(r[3]!, "span")], true), cell(48, [iconBtn("Ellipsis")])]
        : [cell("fill", [text(r[0]!, "span")]), cell(96, [I("Badge", { variant: { Variant: badgeOf(r[1]!) }, props: { Label: r[1]! } })]), cell(96, [text(r[3]!, "span")], true)]));
      return F("data table", { dir: "v", w: desk ? 1120 : 343, gap: 16 }, [
        F("toolbar", { dir: "h", w: "fill", gap: 8, cross: "center" }, [
          I("Input", { variant: { State: "Default", Content: "Placeholder" }, props: { Value: "Filter emails...", "Show icon": true }, w: desk ? 256 : "fill" }),
          ...(desk ? [F("spacer", { dir: "h", w: "fill", h: 8 }), btn("Columns", "outline")] : []),
          iconBtn("Plus", "default"),
        ]),
        F("table", { dir: "v", w: "fill", stroke: "border", radius: "lg", clip: true }, [head, ...rows]),
        F("footer", { dir: desk ? "h" : "v", w: "fill", gap: 16, main: "space-between", cross: desk ? "center" : "min" }, [
          text("1 of 5 row(s) selected.", "span", "muted"),
          I("Pagination", { variant: { Pages: "few" } }),
        ]),
      ]);
    },
    anatomy: ["toolbar: Input + Button", "table: header row + rows of Checkbox, Text, Badge, Button", "footer: Text + Pagination"],
  });

  defs.push({
    name: "Empty State", level: "pattern", group: "Feedback", source: "shadcn empty: Icon, Text, Button",
    description: "Shown when a list has nothing to show.",
    build: () => F("empty state", { dir: "v", w: 480, pad: 48, gap: 16, cross: "center", stroke: "border", dashed: true, radius: "xl" }, [
      F("mark", { dir: "h", w: 48, h: 48, radius: "full", fill: "muted", main: "center", cross: "center" }, [{ ...G("SearchX", 24, "muted-foreground"), name: "empty icon" }]),
      ntext("title", "No results found", "h4"),
      ntext("description", "Try adjusting your search or filter to find what you are looking for.", "span", "muted"),
      btn("Clear filters", "outline"),
    ]),
    anatomy: ["icon in a muted circle", "title + description: Text", "action: Button"],
  });

  defs.push({
    name: "Stepper", level: "pattern", group: "Navigation", source: "derived: Step + Separator",
    description: "Progress through a multi-step flow.",
    axes: [{ name: "Current", values: ["1", "2", "3", "4"] }],
    build: (v) => {
      const labels = ["Account", "Profile", "Billing", "Review"];
      const c = Number(v.Current);
      const kids: FNode[] = [];
      labels.forEach((l, i) => {
        const n = i + 1;
        kids.push(I("Step", { variant: { State: n < c ? "Complete" : n === c ? "Current" : "Upcoming" }, props: { Number: String(n), Label: l }, name: l }));
        if (n < labels.length) kids.push(I("Separator", { variant: { Orientation: "horizontal" }, w: 48 }));
      });
      return F("stepper", { dir: "h", gap: 16, cross: "center" }, kids);
    },
    anatomy: ["Step x 4 joined by Separator"],
  });

  defs.push({
    name: "Login Form", level: "pattern", group: "Forms", source: "shadcn login-04 / login-01: Text, Field, Button, Link, Separator",
    description: "Email and password sign-in with a social option.",
    axes: [{ name: "Viewport", values: ["desktop", "mobile"] }],
    build: (v) => F("login form", { dir: "v", w: v.Viewport === "desktop" ? 384 : 343, pad: 24, gap: 24, fill: "card", stroke: "border", radius: "xl", effect: "shadow-sm" }, [
      F("header", { dir: "v", w: "fill", gap: 8 }, [text("Login to your account", "h4", "default", "fill"), text("Enter your email below to login to your account", "span", "muted", "fill")]),
      F("fields", { dir: "v", w: "fill", gap: 16 }, [
        I("Field", { variant: { State: "Default" }, props: { Label: "Email", "Show description": false }, w: "fill" }),
        I("Field", { variant: { Type: "password", State: "Default" }, props: { Label: "Password", "Show description": false }, w: "fill", name: "Field password" }),
        I("Link", { variant: { State: "Default" }, props: { Label: "Forgot your password?" } }),
      ]),
      F("actions", { dir: "v", w: "fill", gap: 8 }, [btn("Login", "default", "default", "fill"), btn("Login with Google", "outline", "default", "fill")]),
      F("footer", { dir: "h", w: "fill", gap: 8, main: "center", cross: "center" }, [text("Don't have an account?", "span", "muted"), I("Link", { variant: { State: "Default" }, props: { Label: "Sign up" } })]),
    ]),
    anatomy: ["header: Text", "fields: Field x 2 + Link", "actions: Button x 2", "footer: Text + Link"],
  });

  return defs;
}
