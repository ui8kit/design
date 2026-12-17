// Level 4, Templates: page skeletons of patterns with Slot placeholders where the content goes.
// A screen follows a template: it repeats its layout frames and puts real patterns in the slots.
import type { ComponentDef } from "../core/kit";
import { F, I } from "../core/node";

export const VIEWPORT = { desktop: { w: 1440, h: 896 }, mobile: { w: 375, h: 816 } } as const;
const slot = (name: string, w: number | "fill", h: number | "fill") => I("Slot", { props: { Name: name }, w, h, name: "slot " + name });

export function templates(): ComponentDef[] {
  return [
    {
      name: "Dashboard Shell", level: "template", group: "App", source: "shadcn dashboard-01 layout: Sidebar, Nav Bar, Slot",
      description: "Sidebar, top bar and a content column of slots.",
      axes: [{ name: "Viewport", values: ["desktop", "mobile"] }],
      build: (v) => v.Viewport === "desktop"
        ? F("dashboard shell", { dir: "h", w: 1440, h: 896, fill: "background", clip: true }, [
            I("Sidebar", { h: "fill" }),
            F("main", { dir: "v", w: "fill", h: "fill" }, [
              I("Nav Bar", { variant: { Viewport: "desktop" }, w: "fill" }),
              F("content", { dir: "v", w: "fill", h: "fill", pad: 32, gap: 24 }, [slot("Page header", "fill", 40), slot("Key figures", "fill", 128), slot("Main content", "fill", "fill")]),
            ]),
          ])
        : F("dashboard shell", { dir: "v", w: 375, h: 816, fill: "background", clip: true }, [
            I("Nav Bar", { variant: { Viewport: "mobile" }, w: "fill" }),
            F("content", { dir: "v", w: "fill", h: "fill", pad: 16, gap: 16 }, [slot("Page header", "fill", 40), slot("Key figures", "fill", 128), slot("Main content", "fill", "fill")]),
          ]),
      anatomy: ["Sidebar (desktop)", "Nav Bar", "content: Slot x 3"],
    },
    {
      name: "Auth", level: "template", group: "Auth", source: "shadcn login-04 layout: Slot",
      description: "A centred form on a muted canvas.",
      axes: [{ name: "Viewport", values: ["desktop", "mobile"] }],
      build: (v) => F("auth", { dir: "v", w: VIEWPORT[v.Viewport as "desktop"].w, h: VIEWPORT[v.Viewport as "desktop"].h, pad: v.Viewport === "desktop" ? 32 : 16, main: "center", cross: "center", fill: "muted" }, [
        slot("Form", v.Viewport === "desktop" ? 384 : 343, 480),
      ]),
      anatomy: ["canvas: muted", "Slot: the form"],
    },
  ];
}
