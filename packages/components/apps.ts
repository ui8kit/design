// Level 2, Components added for the app files (dashboard, marketing, commerce). Same rules as index.ts.
import type { ComponentDef } from "../core/kit";
import { F, G, I, T } from "../core/node";
import { GLYPHS } from "../primitives";

const M = "muted-foreground";

export function appComponents(): ComponentDef[] {
  return [
    {
      name: "Setting Row", level: "component", group: "Forms", source: "shadcn settings forms: Switch + Text",
      description: "A setting with a label, a description and a switch.",
      axes: [{ name: "Checked", values: ["true", "false"] }],
      properties: [{ name: "Label", type: "text", ref: "label", default: "Marketing emails" }, { name: "Description", type: "text", ref: "desc", default: "Receive emails about new products and features." }],
      build: (v) => F("setting row", { dir: "h", w: 560, pad: 16, gap: 16, cross: "center", stroke: "border", radius: "lg" }, [
        F("texts", { dir: "v", w: "fill", gap: 8 }, [T("Marketing emails", "label", { size: "sm", weight: "medium", w: "fill", ref: "label" }), T("Receive emails about new products and features.", "desc", { size: "sm", color: M, w: "fill", ref: "desc" })]),
        I("Switch", { variant: { Checked: v.Checked!, State: "Default" } }),
      ]),
      anatomy: ["texts: label + description", "Switch"],
    },
    {
      name: "Feature Item", level: "component", group: "Marketing", source: "shadcn blocks (feature sections): Icon + Text",
      description: "A feature with a glyph, a title and a sentence.",
      properties: [{ name: "Title", type: "text", ref: "title", default: "Fast by default" }, { name: "Text", type: "text", ref: "text", default: "Every component is tuned for speed and accessibility." }, { name: "Icon", type: "instanceSwap", ref: "icon", default: "Icon/Star", preferred: GLYPHS }],
      build: () => F("feature", { dir: "v", w: 352, gap: 16 }, [
        F("mark", { dir: "h", w: 40, h: 40, radius: "lg", fill: "secondary", main: "center", cross: "center" }, [G("Star", 20, "secondary-foreground", "icon")]),
        T("Fast by default", "title", { size: "lg", weight: "semibold", w: "fill", ref: "title" }),
        T("Every component is tuned for speed and accessibility.", "text", { size: "sm", color: M, w: "fill", ref: "text" }),
      ]),
      anatomy: ["mark: glyph on secondary", "title", "text"],
    },
    {
      name: "Pricing Card", level: "component", group: "Marketing", source: "shadcn blocks (pricing): Card shape + Button + Icon",
      description: "A plan with its price, features and a call to action.",
      axes: [{ name: "Emphasis", values: ["default", "featured"] }],
      properties: [{ name: "Plan", type: "text", ref: "plan", default: "Pro" }, { name: "Price", type: "text", ref: "price", default: "$29" }, { name: "Note", type: "text", ref: "note", default: "For growing teams." }],
      build: (v) => {
        const f = v.Emphasis === "featured";
        const feature = (t: string) => F("feature", { dir: "h", w: "fill", gap: 8, cross: "center" }, [G("Check", 16, "primary"), T(t, "text", { size: "sm", w: "fill" })]);
        return F("pricing card", { dir: "v", w: 352, pad: 32, gap: 24, fill: "card", stroke: f ? "primary" : "border", strokeW: f ? 2 : 1, radius: "xl", effect: f ? "shadow-lg" : "shadow-sm" }, [
          F("head", { dir: "v", w: "fill", gap: 8 }, [
            F("plan row", { dir: "h", w: "fill", main: "space-between", cross: "center" }, [T("Pro", "plan", { size: "lg", weight: "semibold", ref: "plan" }), ...(f ? [T("Most popular", "flag", { size: "xs", weight: "medium", color: "primary" })] : [])]),
            F("price row", { dir: "h", gap: 8, cross: "max" }, [T("$29", "price", { size: "4xl", weight: "bold", ref: "price" }), T("/ month", "per", { size: "sm", color: M })]),
            T("For growing teams.", "note", { size: "sm", color: M, w: "fill", ref: "note" }),
          ]),
          I("Button", { variant: { Variant: f ? "default" : "outline", Size: "default", State: "Default" }, props: { Label: "Get started" }, w: "fill" }),
          F("features", { dir: "v", w: "fill", gap: 8 }, [feature("Unlimited projects"), feature("Team workspaces"), feature("Priority support")]),
        ]);
      },
      anatomy: ["head: plan, price, note", "action: Button", "features: check + text"],
    },
    {
      name: "Post Card", level: "component", group: "Marketing", source: "shadcn blocks (blog): Image + Text",
      description: "A blog post teaser.",
      properties: [{ name: "Category", type: "text", ref: "cat", default: "Engineering" }, { name: "Title", type: "text", ref: "title", default: "How we build design systems from code" }, { name: "Excerpt", type: "text", ref: "excerpt", default: "A look at the pipeline that turns primitives and recipes into Figma files." }, { name: "Meta", type: "text", ref: "meta", default: "Dec 16, 2026 - 6 min read" }],
      build: () => F("post card", { dir: "v", w: 352, gap: 16 }, [
        I("Image", { variant: { Ratio: "16:9" }, w: "fill", h: 192 }),
        F("texts", { dir: "v", w: "fill", gap: 8 }, [
          T("Engineering", "cat", { size: "xs", weight: "medium", color: "primary", ref: "cat" }),
          T("How we build design systems from code", "title", { size: "lg", weight: "semibold", w: "fill", ref: "title" }),
          T("A look at the pipeline that turns primitives and recipes into Figma files.", "excerpt", { size: "sm", color: M, w: "fill", ref: "excerpt" }),
          T("Dec 16, 2026 - 6 min read", "meta", { size: "xs", color: M, ref: "meta" }),
        ]),
      ]),
      anatomy: ["Image 16:9", "category, title, excerpt, meta"],
    },
    {
      name: "Product Card", level: "component", group: "Commerce", source: "shadcn blocks (ecommerce): Image + Text + Button",
      description: "A product in a grid: image, name, price and a quick add.",
      properties: [{ name: "Name", type: "text", ref: "name", default: "Everyday Tote" }, { name: "Price", type: "text", ref: "price", default: "$48.00" }, { name: "Meta", type: "text", ref: "meta", default: "Canvas, 3 colours" }],
      build: () => F("product card", { dir: "v", w: 272, gap: 16 }, [
        I("Image", { variant: { Ratio: "1:1" }, w: "fill", h: 272 }),
        F("info", { dir: "h", w: "fill", gap: 8, main: "space-between", cross: "min" }, [
          F("texts", { dir: "v", w: "fill", gap: 8 }, [T("Everyday Tote", "name", { size: "sm", weight: "medium", w: "fill", ref: "name" }), T("Canvas, 3 colours", "meta", { size: "xs", color: M, w: "fill", ref: "meta" })]),
          T("$48.00", "price", { size: "sm", weight: "semibold", ref: "price" }),
        ]),
        I("Button", { variant: { Variant: "outline", Size: "sm", State: "Default" }, props: { Label: "Add to cart", "Show icon": true, Icon: "@component:Icon/ShoppingCart" }, w: "fill" }),
      ]),
      anatomy: ["Image 1:1", "name, meta, price", "Button"],
    },
    {
      name: "Cart Line", level: "component", group: "Commerce", source: "shadcn blocks (ecommerce cart): Image + Text + Input + Button",
      description: "A product in the cart with its quantity and price.",
      properties: [{ name: "Name", type: "text", ref: "name", default: "Everyday Tote" }, { name: "Variant", type: "text", ref: "variant", default: "Natural / One size" }, { name: "Price", type: "text", ref: "price", default: "$48.00" }],
      build: () => F("cart line", { dir: "h", w: 720, pad: [16, 0], gap: 16, cross: "center", stroke: "border", sides: [0, 0, 1, 0] }, [
        I("Image", { variant: { Ratio: "1:1" }, w: 80, h: 80 }),
        F("texts", { dir: "v", w: "fill", gap: 8 }, [T("Everyday Tote", "name", { size: "sm", weight: "medium", w: "fill", ref: "name" }), T("Natural / One size", "variant", { size: "xs", color: M, w: "fill", ref: "variant" })]),
        I("Input", { variant: { State: "Default", Content: "Value" }, props: { Value: "1" }, w: 64 }),
        T("$48.00", "price", { size: "sm", weight: "semibold", ref: "price" }),
        I("Button", { variant: { Variant: "ghost", Size: "icon", State: "Default" }, props: { Icon: "@component:Icon/Trash2" } }),
      ]),
      anatomy: ["Image", "name + variant", "quantity: Input", "price", "remove: Button"],
    },
    {
      name: "Summary Line", level: "component", group: "Commerce", source: "shadcn blocks (order summary): Text",
      description: "A label and an amount in an order summary.",
      axes: [{ name: "Emphasis", values: ["default", "total"] }],
      properties: [{ name: "Label", type: "text", ref: "label", default: "Subtotal" }, { name: "Amount", type: "text", ref: "amount", default: "$96.00" }],
      build: (v) => F("summary line", { dir: "h", w: 320, main: "space-between", cross: "center" }, [
        T("Subtotal", "label", { size: v.Emphasis === "total" ? "base" : "sm", weight: v.Emphasis === "total" ? "semibold" : "normal", color: v.Emphasis === "total" ? "foreground" : M, ref: "label" }),
        T("$96.00", "amount", { size: v.Emphasis === "total" ? "base" : "sm", weight: v.Emphasis === "total" ? "semibold" : "medium", ref: "amount" }),
      ]),
      anatomy: ["label", "amount"],
    },
    {
      name: "Filter Option", level: "component", group: "Commerce", source: "shadcn checkbox with label",
      description: "A checkbox with its label and a count.",
      axes: [{ name: "Checked", values: ["false", "true"] }],
      properties: [{ name: "Label", type: "text", ref: "label", default: "Bags" }, { name: "Count", type: "text", ref: "count", default: "24" }],
      build: (v) => F("filter option", { dir: "h", w: 224, gap: 8, cross: "center" }, [
        I("Checkbox", { variant: { Checked: v.Checked!, State: "Default" } }),
        T("Bags", "label", { size: "sm", w: "fill", ref: "label" }),
        T("24", "count", { size: "xs", color: M, ref: "count" }),
      ]),
      anatomy: ["Checkbox", "label", "count"],
    },
  ];
}
