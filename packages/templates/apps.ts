// Level 4, Templates added for the app files.
import type { ComponentDef } from "../core/kit";
import { F, I } from "../core/node";

const slot = (name: string, w: number | "fill", h: number | "fill") => I("Slot", { props: { Name: name }, w, h, name: "slot " + name });

export function appTemplates(): ComponentDef[] {
  return [
    {
      name: "Settings Page", level: "template", group: "App", source: "Sidebar, Nav Bar, Page Header, Tabs, Slot",
      description: "An app page with a title, tabs and one content column.",
      build: () => F("settings page", { dir: "h", w: 1440, h: 896, fill: "background", clip: true }, [
        I("Sidebar", { h: "fill" }),
        F("main", { dir: "v", w: "fill", h: "fill" }, [
          I("Nav Bar", { variant: { Viewport: "desktop" }, w: "fill" }),
          F("content", { dir: "v", w: "fill", h: "fill", pad: 32, gap: 24 }, [slot("Page header", "fill", 56), I("Tabs", { variant: { Active: "1" } }), slot("Form", 720, "fill")]),
        ]),
      ]),
      anatomy: ["Sidebar", "Nav Bar", "Slot: header", "Tabs", "Slot: form"],
    },
    {
      name: "Marketing Page", level: "template", group: "Marketing", source: "Site Header, Slot, Site Footer",
      description: "A website page: header, stacked sections, footer.",
      axes: [{ name: "Viewport", values: ["desktop", "mobile"] }],
      build: (v) => {
        const desk = v.Viewport === "desktop";
        return F("marketing page", { dir: "v", w: desk ? 1440 : 375, fill: "background" }, [
          I("Site Header", { variant: { Viewport: v.Viewport!, Kind: "site" }, w: "fill" }),
          F("sections", { dir: "v", w: "fill", pad: desk ? [64, 128] : [32, 16], gap: 32 }, [slot("Hero", "fill", desk ? 480 : 320), slot("Section", "fill", 320), slot("Section", "fill", 320)]),
          I("Site Footer", { variant: { Viewport: v.Viewport! }, w: "fill" }),
        ]);
      },
      anatomy: ["Site Header", "Slot sections", "Site Footer"],
    },
    {
      name: "Shop Page", level: "template", group: "Commerce", source: "Site Header (shop), Slot, Site Footer",
      description: "A store page: header, an aside and a main column, footer.",
      axes: [{ name: "Layout", values: ["aside", "single", "two-column"] }],
      build: (v) => F("shop page", { dir: "v", w: 1440, fill: "background" }, [
        I("Site Header", { variant: { Viewport: "desktop", Kind: "shop" }, w: "fill" }),
        F("body", { dir: "h", w: "fill", pad: [48, 128], gap: 32 }, v.Layout === "aside" ? [slot("Filters", 224, 640), slot("Products", "fill", 640)]
          : v.Layout === "two-column" ? [slot("Main", "fill", 640), slot("Summary", 384, 480)] : [slot("Main", "fill", 640)]),
        I("Site Footer", { variant: { Viewport: "desktop" }, w: "fill" }),
      ]),
      anatomy: ["Site Header (shop)", "Slot", "Site Footer"],
    },
  ];
}
