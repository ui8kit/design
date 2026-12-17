// Level 4, the Cabinet Shell template: the frame every cabinet view sits in.
import type { ComponentDef } from "../core/kit";
import { F, I } from "../core/node";

const slot = (name: string, w: number | "fill", h: number | "fill") => I("Slot", { props: { Name: name }, w, h, name: "slot " + name });

export function cabinetTemplates(): ComponentDef[] {
  return [{
    name: "Cabinet Shell", level: "template", group: "Cabinet", source: "Cabinet Sidebar, Nav Bar, Page Header, Slot",
    description: "A cabinet page: the cabinet sidebar, the top bar, a page header and the view.",
    axes: [{ name: "Viewport", values: ["desktop", "mobile"] }],
    build: (v) => v.Viewport === "desktop"
      ? F("cabinet shell", { dir: "h", w: 1440, h: 896, fill: "background", clip: true }, [
          I("Cabinet Sidebar", { variant: { Active: "cabinet" }, h: "fill" }),
          F("main", { dir: "v", w: "fill", h: "fill" }, [
            I("Nav Bar", { variant: { Viewport: "desktop" }, w: "fill" }),
            F("content", { dir: "v", w: "fill", h: "fill", pad: 32, gap: 32 }, [I("Page Header", { variant: { Actions: "two" }, w: "fill" }), slot("View", "fill", "fill")]),
          ]),
        ])
      : F("cabinet shell", { dir: "v", w: 375, h: 816, fill: "background", clip: true }, [
          I("Nav Bar", { variant: { Viewport: "mobile" }, w: "fill" }),
          F("content", { dir: "v", w: "fill", h: "fill", pad: 16, gap: 16 }, [slot("View", "fill", "fill")]),
        ]),
    anatomy: ["Cabinet Sidebar (desktop)", "Nav Bar", "Page Header", "Slot: the view (widgets, Kanban Board or Calendar)"],
  }];
}
