// Screens of the app files. Layout frames and instances only.
import { F, I, type FNode } from "../core/node";
import { text } from "../core/compose";
import { KIT_SCREENS, screenRoot, type ScreenDef } from "./index";

const shell = (name: string, content: FNode[]) => screenRoot(name, "desktop", "background", { dir: "h", h: 1024 }, [
  I("Sidebar", { h: "fill" }),
  F("main", { dir: "v", w: "fill", h: "fill" }, [I("Nav Bar", { variant: { Viewport: "desktop" }, w: "fill" }), F("content", { dir: "v", w: "fill", pad: 32, gap: 24 }, content)]),
]);
const site = (name: string, vp: "desktop" | "mobile", kind: "site" | "shop", sections: FNode[]) =>
  screenRoot(name, vp, "background", { dir: "v", h: "hug" }, [I("Site Header", { variant: { Viewport: vp, Kind: kind }, w: "fill" }), ...sections, I("Site Footer", { variant: { Viewport: vp }, w: "fill" })]);
const body = (kids: FNode[], gap = 32) => F("body", { dir: "h", w: "fill", pad: [48, 128], gap }, kids);

export const DASHBOARD_SCREENS: ScreenDef[] = [
  ...KIT_SCREENS.filter((s) => s.name === "Dashboard").map((s) => ({ ...s, name: "Overview", build: () => { const n = s.build(); n.name = "Overview"; return n; } })),
  { name: "Customers", template: "Dashboard Shell", viewport: "desktop", build: () => shell("Customers", [
    I("Page Header", { variant: { Actions: "two" }, w: "fill" }),
    I("Tabs", { variant: { Active: "1" }, props: { "Tab 1": "All", "Tab 2": "Active", "Tab 3": "Archived" } }),
    I("Data Table", { variant: { Viewport: "desktop" }, w: "fill" }),
  ]) },
  { name: "Settings", template: "Settings Page", viewport: "desktop", build: () => shell("Settings", [
    F("titles", { dir: "v", gap: 8 }, [text("Settings", "h3"), text("Manage your account and notifications.", "span", "muted")]),
    I("Tabs", { variant: { Active: "1" }, props: { "Tab 1": "Profile", "Tab 2": "Notifications", "Tab 3": "Billing" } }),
    I("Settings Panel"),
  ]) },
];

export const MARKETING_SCREENS: ScreenDef[] = [
  { name: "Landing", template: "Marketing Page", viewport: "desktop", build: () => site("Landing", "desktop", "site", [I("Hero", { variant: { Viewport: "desktop" } }), I("Feature Grid", { variant: { Viewport: "desktop" } }), I("CTA Banner")]) },
  { name: "Landing", template: "Marketing Page", viewport: "mobile", build: () => site("Landing", "mobile", "site", [I("Hero", { variant: { Viewport: "mobile" } }), I("Feature Grid", { variant: { Viewport: "mobile" } })]) },
  { name: "Pricing", template: "Marketing Page", viewport: "desktop", build: () => site("Pricing", "desktop", "site", [I("Pricing Section"), I("FAQ")]) },
  { name: "Blog", template: "Marketing Page", viewport: "desktop", build: () => site("Blog", "desktop", "site", [I("Blog Grid"), I("Newsletter")]) },
];

export const COMMERCE_SCREENS: ScreenDef[] = [
  { name: "Catalog", template: "Shop Page", viewport: "desktop", build: () => site("Catalog", "desktop", "shop", [body([I("Filter Panel"), I("Product Grid", { variant: { Viewport: "desktop" }, w: "fill" })])]) },
  { name: "Catalog", template: "Shop Page", viewport: "mobile", build: () => site("Catalog", "mobile", "shop", [F("body", { dir: "v", w: "fill", pad: 16, gap: 16 }, [text("Bags", "h3"), I("Product Grid", { variant: { Viewport: "mobile" }, w: "fill" })])]) },
  { name: "Product", template: "Shop Page", viewport: "desktop", build: () => site("Product", "desktop", "shop", [body([I("Product Detail", { w: "fill" })])]) },
  { name: "Cart", template: "Shop Page", viewport: "desktop", build: () => site("Cart", "desktop", "shop", [body([I("Cart List", { w: "fill" }), I("Order Summary", { variant: { Action: "checkout" } })], 64)]) },
  { name: "Checkout", template: "Shop Page", viewport: "desktop", build: () => site("Checkout", "desktop", "shop", [
    F("steps", { dir: "h", w: "fill", pad: [32, 128, 0, 128], main: "center" }, [I("Stepper", { variant: { Current: "3" } })]),
    body([I("Checkout Form", { w: "fill" }), I("Order Summary", { variant: { Action: "pay" } })], 64),
  ]) },
];
