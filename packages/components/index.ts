// Level 2, Components (molecules): compositions of primitives (atoms) only. No raw paint or typography.
import type { ComponentDef } from "../core/kit";
import { F, G, I, T, type FNode } from "../core/node";
import { GLYPHS } from "../primitives";

const B = (variant: string, size = "default", label = "Action", more: Record<string, string | boolean> = {}) =>
  I("Button", { variant: { Variant: variant, Size: size, State: "Default" }, props: { Label: label, ...more } });

const FIELD_VALUE: Record<string, string> = { email: "name@example.com", password: "••••••••", text: "Placeholder" };

export function components(): ComponentDef[] {
  const defs: ComponentDef[] = [];

  // ---- Field ---------------------------------------------------------------------------------------------
  defs.push({
    name: "Field", level: "component", group: "Forms", source: "shadcn field + Input (the label text follows the Label recipe)",
    description: "A labelled form control with an optional description and an error message.",
    axes: [{ name: "Type", values: ["email", "password", "text"] }, { name: "State", values: ["Default", "Invalid", "Disabled"] }],
    properties: [
      { name: "Label", type: "text", ref: "label", default: "Email" },
      { name: "Description", type: "text", ref: "desc", default: "We will never share your email." },
      { name: "Message", type: "text", ref: "message", default: "Please enter a valid email." },
      { name: "Show description", type: "boolean", ref: "desc-show", default: true },
      { name: "Show message", type: "boolean", ref: "msg-show", default: false },
    ],
    build: (v) => F("field", { dir: "v", w: 320, gap: 8 }, [
      F("label", { dir: "h", opacity: v.State === "Disabled" ? 0.5 : 1 }, [T("Email", "label", { size: "sm", weight: "medium", ref: "label" })]),
      I("Input", { variant: { State: v.State!, Content: v.Type === "password" ? "Value" : "Placeholder" }, props: { Value: FIELD_VALUE[v.Type!]! }, w: "fill" }),
      T("We will never share your email.", "desc", { size: "xs", color: "muted-foreground", w: "fill", ref: ["desc", "desc-show"] }),
      T("Please enter a valid email.", "message", { size: "xs", color: "destructive", w: "fill", ref: ["message", "msg-show"], visible: v.State === "Invalid" }),
    ]),
    derived: ["Type is drawn as the input text: email shows name@example.com, password shows masked dots, text shows a neutral placeholder."],
    anatomy: ["label: Label", "control: Input", "description: Text (Show description)", "message: Text (Show message; shown when Invalid)"],
    examples: [{ name: "email", variant: { State: "Default" } }, { name: "invalid", variant: { State: "Invalid" }, props: { "Show message": true } }],
  });

  // ---- Badge ---------------------------------------------------------------------------------------------
  defs.push({
    name: "Badge", level: "component", group: "Feedback", source: "shadcn badge + Text",
    description: "A short status label.",
    axes: [{ name: "Variant", values: ["default", "secondary", "outline", "destructive"] }],
    properties: [{ name: "Label", type: "text", ref: "label", default: "Badge" }],
    build: (v) => {
      const map: Record<string, { fill?: any; stroke?: any; color: any }> = {
        default: { fill: "primary", color: "primary-foreground" },
        secondary: { fill: "secondary", color: "secondary-foreground" },
        outline: { stroke: "border", color: "foreground" },
        destructive: { fill: "destructive", color: "destructive-foreground" },
      };
      const s = map[v.Variant!]!;
      return F("badge", { dir: "h", h: 24, pad: [0, 8], gap: 4, radius: "full", main: "center", cross: "center", fill: s.fill, stroke: s.stroke }, [
        T("Badge", "label", { size: "xs", weight: "medium", color: s.color, ref: "label" }),
      ]);
    },
    anatomy: ["badge: pill", "label: text-xs medium"], examples: [{ name: "default" }, { name: "destructive", variant: { Variant: "destructive" } }],
  });

  // ---- Alert ---------------------------------------------------------------------------------------------
  defs.push({
    name: "Alert", level: "component", group: "Feedback", source: "shadcn alert + Icon + Text",
    description: "An inline callout with a title and a description.",
    axes: [{ name: "Variant", values: ["default", "destructive"] }],
    properties: [
      { name: "Title", type: "text", ref: "title", default: "Heads up" },
      { name: "Description", type: "text", ref: "description", default: "You can add components to your app using the CLI." },
      { name: "Icon", type: "instanceSwap", ref: "icon", default: "Icon/Info", preferred: GLYPHS },
    ],
    build: (v) => {
      const dest = v.Variant === "destructive";
      return F("alert", { dir: "h", w: 416, pad: 16, gap: 16, cross: "min", radius: "lg", fill: "card", stroke: dest ? "destructive" : "border" }, [
        G(dest ? "CircleAlert" : "Info", 16, dest ? "destructive" : "foreground", "icon"),
        F("body", { dir: "v", w: "fill", gap: 8 }, [
          T("Heads up", "title", { size: "sm", weight: "medium", w: "fill", color: dest ? "destructive" : "foreground", ref: "title" }),
          T("You can add components to your app using the CLI.", "description", { size: "sm", color: "muted-foreground", w: "fill", ref: "description" }),
        ]),
      ]);
    },
    anatomy: ["icon: Icon/*", "title", "description"], examples: [{ name: "info" }, { name: "error", variant: { Variant: "destructive" } }],
  });

  // ---- Card ----------------------------------------------------------------------------------------------
  defs.push({
    name: "Card", level: "component", group: "Surfaces", source: "shadcn card + Box + Text + Button",
    description: "A bordered surface with a header, a body and an optional footer of actions.",
    axes: [{ name: "Variant", values: ["default", "muted"] }],
    properties: [
      { name: "Title", type: "text", ref: "title", default: "Card title" },
      { name: "Description", type: "text", ref: "desc", default: "Card description" },
      { name: "Body", type: "text", ref: "body", default: "Card content goes here." },
      { name: "Show description", type: "boolean", ref: "desc-show", default: true },
      { name: "Show footer", type: "boolean", ref: "footer-show", default: true },
    ],
    build: (v) => F("card", { dir: "v", w: 360, pad: 24, gap: 24, fill: v.Variant === "muted" ? "muted" : "card", stroke: "border", radius: "xl", effect: "shadow-sm", clip: true }, [
      F("header", { dir: "v", w: "fill", gap: 8 }, [
        T("Card title", "title", { size: "base", weight: "semibold", w: "fill", color: "card-foreground", ref: "title" }),
        T("Card description", "desc", { size: "sm", color: "muted-foreground", w: "fill", ref: ["desc", "desc-show"] }),
      ]),
      T("Card content goes here.", "body", { size: "sm", color: "card-foreground", w: "fill", ref: "body" }),
      F("footer", { dir: "h", gap: 8, cross: "center", ref: "footer-show" }, [B("default", "sm", "Action"), B("outline", "sm", "Cancel")]),
    ]),
    anatomy: ["header: title + description", "body", "footer: Button instances"], examples: [{ name: "default" }],
  });

  // ---- Tabs ----------------------------------------------------------------------------------------------
  defs.push({
    name: "Tabs", level: "component", group: "Navigation", source: "shadcn tabs + Button-like triggers",
    description: "A horizontal tab list with one active tab.",
    axes: [{ name: "Active", values: ["1", "2", "3"] }],
    properties: [{ name: "Tab 1", type: "text", ref: "t1", default: "Account" }, { name: "Tab 2", type: "text", ref: "t2", default: "Password" }, { name: "Tab 3", type: "text", ref: "t3", default: "Team" }],
    build: (v) => {
      const tab = (n: string, label: string, active: boolean) =>
        F("tab " + n, { dir: "h", h: 32, pad: [0, 16], radius: "md", main: "center", cross: "center", fill: active ? "background" : undefined, effect: active ? "shadow-xs" : undefined }, [
          T(label, "label", { size: "sm", weight: "medium", color: active ? "foreground" : "muted-foreground", ref: "t" + n }),
        ]);
      return F("tabs", { dir: "h", radius: "lg", fill: "muted" }, [tab("1", "Account", v.Active === "1"), tab("2", "Password", v.Active === "2"), tab("3", "Team", v.Active === "3")]);
    },
    anatomy: ["list: muted track", "tab: active = background + shadow"], examples: [{ name: "account", variant: { Active: "1" } }],
  });

  // ---- Menu ----------------------------------------------------------------------------------------------
  defs.push({
    name: "Menu", level: "component", group: "Overlays", source: "shadcn dropdown-menu + Select Option",
    description: "A popover menu of selectable items.",
    axes: [{ name: "State", values: ["Default", "With shortcuts"] }],
    properties: [{ name: "Item 1", type: "text", ref: "i1", default: "Profile" }, { name: "Item 2", type: "text", ref: "i2", default: "Billing" }, { name: "Item 3", type: "text", ref: "i3", default: "Log out" }],
    build: (v) => {
      const item = (n: string, label: string, shortcut?: string) =>
        F("item " + n, { dir: "h", w: "fill", h: 32, pad: [0, 8], gap: 8, main: "space-between", cross: "center", radius: "sm" }, [
          T(label, "label", { size: "sm", ref: "i" + n }),
          ...(shortcut && v.State === "With shortcuts" ? [T(shortcut, "shortcut", { size: "xs", color: "muted-foreground" })] : []),
        ]);
      return F("menu", { dir: "v", w: 224, pad: 8, gap: 0, fill: "popover", stroke: "border", radius: "md", effect: "shadow-md" }, [
        item("1", "Profile", "⇧⌘P"), item("2", "Billing", "⌘B"),
        I("Separator", { variant: { Orientation: "horizontal" }, w: "fill" }),
        item("3", "Log out", "⇧⌘Q"),
      ]);
    },
    anatomy: ["menu: popover surface", "item: Select Option-like row", "separator: Separator"], examples: [{ name: "default" }],
  });

  // ---- Pagination ----------------------------------------------------------------------------------------
  defs.push({
    name: "Pagination", level: "component", group: "Navigation", source: "shadcn pagination + Button",
    description: "Previous / next controls with page numbers.",
    axes: [{ name: "Pages", values: ["few", "many"] }],
    build: (v) => {
      const page = (n: string, active = false) => I("Button", { variant: { Variant: active ? "outline" : "ghost", Size: "sm", State: "Default" }, props: { Label: n }, name: "page " + n });
      return F("pagination", { dir: "h", gap: 8, cross: "center" }, [
        B("ghost", "default", "Previous", { "Show icon": true, Icon: "@component:Icon/ChevronLeft" }),
        page("1", true), page("2"), page("3"),
        ...(v.Pages === "many" ? [F("ellipsis", { dir: "h", w: 32, h: 32, main: "center", cross: "center" }, [T("…", "e", { size: "sm", color: "muted-foreground" })]), page("8"), page("9"), page("10")] : []),
        B("ghost", "default", "Next"),
      ]);
    },
    anatomy: ["previous / next: Button", "page: Button sm"], derived: ["PaginationLink size=icon (a square with a number) is drawn as Button size sm: icon buttons carry no label in the kit."], examples: [{ name: "few" }, { name: "many", variant: { Pages: "many" } }],
  });

  // ---- Toast ---------------------------------------------------------------------------------------------
  defs.push({
    name: "Toast", level: "component", group: "Feedback", source: "shadcn sonner + Alert shape",
    description: "A transient notification.",
    axes: [{ name: "Variant", values: ["default", "success", "error"] }],
    properties: [{ name: "Title", type: "text", ref: "title", default: "Event created" }, { name: "Description", type: "text", ref: "description", default: "Monday, January 1st at 12:00 PM." }],
    build: (v) => {
      const icon = v.Variant === "success" ? "CircleCheck" : v.Variant === "error" ? "CircleAlert" : "Info";
      const color = v.Variant === "error" ? "destructive" : "foreground";
      return F("toast", { dir: "h", w: 360, pad: 16, gap: 16, cross: "min", fill: "background", stroke: "border", radius: "lg", effect: "shadow-lg" }, [
        G(icon, 16, color),
        F("body", { dir: "v", w: "fill", gap: 8 }, [
          T("Event created", "title", { size: "sm", weight: "semibold", w: "fill", ref: "title" }),
          T("Monday, January 1st at 12:00 PM.", "description", { size: "sm", color: "muted-foreground", w: "fill", ref: "description" }),
        ]),
        G("X", 14, "muted-foreground"),
      ]);
    },
    anatomy: ["icon", "title", "description", "close"], examples: [{ name: "default" }, { name: "success", variant: { Variant: "success" } }],
  });

  // ---- Breadcrumb ----------------------------------------------------------------------------------------
  defs.push({
    name: "Breadcrumb", level: "component", group: "Navigation", source: "shadcn breadcrumb + Link + Text",
    description: "A trail of links to the current page.",
    axes: [{ name: "Depth", values: ["2", "3", "4"] }],
    properties: [{ name: "Current", type: "text", ref: "cur", default: "Current" }],
    build: (v) => {
      const n = Number(v.Depth);
      const crumb = (label: string, last: boolean, ref?: string) =>
        last ? T(label, "current", { size: "sm", weight: "normal", color: "foreground", ref: ref ?? "cur" })
             : I("Link", { variant: { State: "Default" }, props: { Label: label }, name: label });
      const parts: FNode[] = [];
      const labels = ["Home", "Library", "Data", "Current"].slice(0, n - 1).concat(["Current"]);
      labels.forEach((l, i) => {
        parts.push(crumb(l, i === labels.length - 1));
        if (i < labels.length - 1) parts.push(G("ChevronRight", 14, "muted-foreground"));
      });
      return F("breadcrumb", { dir: "h", gap: 8, cross: "center" }, parts);
    },
    anatomy: ["link: Link", "separator: chevron", "current: Text"], examples: [{ name: "3", variant: { Depth: "3" } }],
  });

  // ---- Avatar --------------------------------------------------------------------------------------------
  defs.push({
    name: "Avatar", level: "component", group: "Media", source: "shadcn avatar + Text",
    description: "A circular user mark with initials (or an image fill).",
    axes: [{ name: "Size", values: ["sm", "default", "lg"] }],
    properties: [{ name: "Initials", type: "text", ref: "initials", default: "SC" }],
    build: (v) => {
      const s = { sm: 24, default: 32, lg: 40 }[v.Size!]!;
      return F("avatar", { dir: "h", w: s, h: s, radius: "full", fill: "muted", main: "center", cross: "center", clip: true }, [
        T("SC", "initials", { size: v.Size === "sm" ? "xs" : "sm", weight: "medium", color: "muted-foreground", ref: "initials" }),
      ]);
    },
    anatomy: ["avatar: circle", "initials: text (or replace with an image fill)"], examples: [{ name: "default" }],
  });

  // ---- Nav Item ------------------------------------------------------------------------------------------
  defs.push({
    name: "Nav Item", level: "component", group: "Navigation", source: "shadcn sidebar (sidebarMenuButtonVariants) + Icon + Text",
    description: "A sidebar navigation row with a glyph and a label.",
    axes: [{ name: "State", values: ["Default", "Hover", "Active"] }],
    properties: [{ name: "Label", type: "text", ref: "label", default: "Dashboard" }, { name: "Icon", type: "instanceSwap", ref: "icon", default: "Icon/LayoutDashboard", preferred: GLYPHS.concat(["Icon/LayoutDashboard", "Icon/Inbox", "Icon/Users", "Icon/Folder", "Icon/ChartColumn", "Icon/CreditCard", "Icon/Package", "Icon/House", "Icon/ShoppingCart", "Icon/FileText"]) }],
    build: (v) => {
      const on = v.State !== "Default";
      return F("nav item", { dir: "h", w: 224, h: 32, pad: [0, 8], gap: 8, cross: "center", radius: "md", fill: on ? "sidebar-accent" : undefined }, [
        G("LayoutDashboard", 16, on ? "sidebar-accent-foreground" : "sidebar-foreground", "icon"),
        T("Dashboard", "label", { size: "sm", weight: v.State === "Active" ? "medium" : "normal", color: on ? "sidebar-accent-foreground" : "sidebar-foreground", w: "fill", ref: "label" }),
      ]);
    },
    anatomy: ["row: h-8 rounded-md", "icon", "label"], examples: [{ name: "active", variant: { State: "Active" } }],
    derived: ["sidebar menu button p-2 / h-8: drawn as a 32 px row with 8 px sides."],
  });

  // ---- Stat ----------------------------------------------------------------------------------------------
  defs.push({
    name: "Stat", level: "component", group: "Data display", source: "shadcn card (dashboard-01 section cards) + Icon + Text",
    description: "A key figure with a label and a trend.",
    axes: [{ name: "Trend", values: ["up", "down"] }],
    properties: [{ name: "Label", type: "text", ref: "label", default: "Total revenue" }, { name: "Value", type: "text", ref: "value", default: "$1,250.00" }, { name: "Delta", type: "text", ref: "delta", default: "+12.5%" }, { name: "Note", type: "text", ref: "note", default: "Trending up this month" }],
    build: (v) => F("stat", { dir: "v", w: 256, pad: 24, gap: 8, fill: "card", stroke: "border", radius: "xl", effect: "shadow-xs" }, [
      F("head", { dir: "h", w: "fill", main: "space-between", cross: "center" }, [
        T("Total revenue", "label", { size: "sm", color: "muted-foreground", ref: "label" }),
        F("delta", { dir: "h", gap: 8, cross: "center" }, [G(v.Trend === "up" ? "TrendingUp" : "TrendingDown", 14, v.Trend === "up" ? "foreground" : "destructive"), T("+12.5%", "delta", { size: "xs", weight: "medium", color: v.Trend === "up" ? "foreground" : "destructive", ref: "delta" })]),
      ]),
      T("$1,250.00", "value", { size: "2xl", weight: "semibold", ref: "value" }),
      T("Trending up this month", "note", { size: "xs", color: "muted-foreground", ref: "note" }),
    ]),
    anatomy: ["label + delta", "value", "note"], examples: [{ name: "up" }],
  });

  // ---- Step ----------------------------------------------------------------------------------------------
  defs.push({
    name: "Step", level: "component", group: "Navigation", source: "derived (no shadcn stepper): Badge shape + Icon + Text",
    description: "One step of a stepper.",
    axes: [{ name: "State", values: ["Complete", "Current", "Upcoming"] }],
    properties: [{ name: "Number", type: "text", ref: "num", default: "1" }, { name: "Label", type: "text", ref: "label", default: "Account" }],
    build: (v) => {
      const s = v.State!;
      return F("step", { dir: "h", gap: 8, cross: "center" }, [
        F("mark", { dir: "h", w: 32, h: 32, radius: "full", main: "center", cross: "center", fill: s === "Upcoming" ? undefined : "primary", stroke: s === "Upcoming" ? "border" : undefined },
          s === "Complete" ? [G("Check", 16, "primary-foreground")] : [T("1", "num", { size: "sm", weight: "medium", color: s === "Current" ? "primary-foreground" : "muted-foreground", ref: "num" })]),
        T("Account", "label", { size: "sm", weight: s === "Current" ? "semibold" : "normal", color: s === "Upcoming" ? "muted-foreground" : "foreground", ref: "label" }),
      ]);
    },
    anatomy: ["mark: number or check", "label"], examples: [{ name: "current", variant: { State: "Current" } }],
    derived: ["shadcn has no stepper; the step is drawn from the badge and button tokens."],
  });

  // ---- Confirm Dialog ------------------------------------------------------------------------------------
  defs.push({
    name: "Confirm Dialog", level: "component", group: "Overlays", source: "shadcn dialog (dialog-content, header, footer) + Button",
    description: "A dialog with a title, a description and two actions.",
    axes: [{ name: "Variant", values: ["default", "destructive"] }],
    properties: [{ name: "Title", type: "text", ref: "title", default: "Are you absolutely sure?" }, { name: "Description", type: "text", ref: "description", default: "This action cannot be undone." }],
    build: (v) => F("dialog", { dir: "v", w: 448, pad: 24, gap: 16, fill: "background", stroke: "border", radius: "lg", effect: "shadow-lg" }, [
      F("header", { dir: "v", w: "fill", gap: 8 }, [
        T("Are you absolutely sure?", "title", { size: "lg", weight: "semibold", w: "fill", ref: "title" }),
        T("This action cannot be undone.", "description", { size: "sm", color: "muted-foreground", w: "fill", ref: "description" }),
      ]),
      F("footer", { dir: "h", w: "fill", gap: 8, main: "max" }, [B("outline", "default", "Cancel"), B(v.Variant === "destructive" ? "destructive" : "default", "default", "Continue")]),
    ]),
    anatomy: ["surface: the Dialog recipe", "header", "footer: Button instances"], examples: [{ name: "destructive", variant: { Variant: "destructive" } }],
  });

  return defs;
}
