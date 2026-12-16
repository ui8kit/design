// Screens: frames of layout only (no paint, no text of their own) holding instances of patterns, components and
// primitives. The root frame may bind the canvas colour (background or muted). The atomic check enforces this.
import { F, I, type FNode } from "../core/node";
import { VIEWPORT } from "../templates";

export type Viewport = keyof typeof VIEWPORT;
export interface ScreenDef { name: string; template: string; viewport: Viewport; build: () => FNode }

const text = (t: string, tag = "span", tone = "default") => I("Text", { variant: { Tag: tag, Tone: tone }, props: { Text: t }, name: t });
const btn = (label: string, variant = "default") => I("Button", { variant: { Variant: variant, Size: "default", State: "Default" }, props: { Label: label, "Show icon": true, Icon: "@component:Icon/Download" }, name: "button " + label });

/** the root of a screen */
export const screenRoot = (name: string, vp: Viewport, canvas: "background" | "muted", o: { dir: "h" | "v"; pad?: number; gap?: number; main?: any; cross?: any; h?: number | "hug" }, children: FNode[]) =>
  F(name, { dir: o.dir, w: VIEWPORT[vp].w, h: o.h ?? VIEWPORT[vp].h, fill: canvas, pad: o.pad, gap: o.gap, main: o.main, cross: o.cross, clip: true }, children);

export const KIT_SCREENS: ScreenDef[] = [
  { name: "Login", template: "Auth", viewport: "desktop", build: () => screenRoot("Login", "desktop", "muted", { dir: "v", pad: 32, main: "center", cross: "center" }, [I("Login Form", { variant: { Viewport: "desktop" } })]) },
  { name: "Login", template: "Auth", viewport: "mobile", build: () => screenRoot("Login", "mobile", "muted", { dir: "v", pad: 16, main: "center", cross: "center" }, [I("Login Form", { variant: { Viewport: "mobile" } })]) },
  {
    name: "Dashboard", template: "Dashboard Shell", viewport: "desktop",
    build: () => screenRoot("Dashboard", "desktop", "background", { dir: "h", h: 1280 }, [
      I("Sidebar", { h: "fill" }),
      F("main", { dir: "v", w: "fill", h: "fill" }, [
        I("Nav Bar", { variant: { Viewport: "desktop" }, w: "fill" }),
        F("content", { dir: "v", w: "fill", pad: 32, gap: 24 }, [
          F("page header", { dir: "h", w: "fill", main: "space-between", cross: "center" }, [text("Dashboard", "h3"), btn("Download")]),
          I("Stats Row", { variant: { Viewport: "desktop" }, w: "fill" }),
          I("Chart Panel", { variant: { Viewport: "desktop" }, w: "fill" }),
          I("Data Table", { variant: { Viewport: "desktop" }, w: "fill" }),
        ]),
      ]),
    ]),
  },
  {
    name: "Dashboard", template: "Dashboard Shell", viewport: "mobile",
    build: () => screenRoot("Dashboard", "mobile", "background", { dir: "v", h: "hug" }, [
      I("Nav Bar", { variant: { Viewport: "mobile" }, w: "fill" }),
      F("content", { dir: "v", w: "fill", pad: 16, gap: 16 }, [
        text("Dashboard", "h3"),
        I("Stats Row", { variant: { Viewport: "mobile" }, w: "fill" }),
        I("Chart Panel", { variant: { Viewport: "mobile" }, w: "fill" }),
        I("Data Table", { variant: { Viewport: "mobile" }, w: "fill" }),
      ]),
    ]),
  },
];
