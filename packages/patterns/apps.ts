// Level 3, Patterns added for the app files (dashboard, marketing, commerce).
import type { ComponentDef } from "../core/kit";
import { F, G, I, type FNode } from "../core/node";
import { btn, iconBtn, image, link, ntext, swap, text } from "../core/compose";

const DESK = 1440, MOB = 375;
const section = (name: string, desk: boolean, kids: FNode[], o: { fill?: string; gap?: number; cross?: any } = {}) =>
  F(name, { dir: "v", w: desk ? DESK : MOB, pad: desk ? [96, 128] : [48, 16], gap: o.gap ?? (desk ? 48 : 32), cross: o.cross, fill: o.fill }, kids);
const vp = { name: "Viewport", values: ["desktop", "mobile"] };
const heading = (title: string, lead: string, center = true) => F("heading", { dir: "v", w: "fill", gap: 16, cross: center ? "center" : "min" }, [text(title, "h2"), text(lead, "p", "muted")]);
const row = (name: string, kids: FNode[], gap = 32) => F(name, { dir: "h", w: "fill", gap }, kids);

export function appPatterns(): ComponentDef[] {
  const defs: ComponentDef[] = [];
  const add = (d: ComponentDef) => defs.push(d);

  // ---- shared app parts -------------------------------------------------------------------------------
  add({
    name: "Page Header", level: "pattern", group: "App", source: "shadcn dashboard pages: Text + Button",
    description: "The title row of an app page with its actions.",
    axes: [{ name: "Actions", values: ["one", "two"] }],
    build: (v) => F("page header", { dir: "h", w: 1120, gap: 16, main: "space-between", cross: "center" }, [
      F("titles", { dir: "v", gap: 8 }, [ntext("title", "Customers", "h3"), ntext("subtitle", "Manage your customers and their orders.", "span", "muted")]),
      F("actions", { dir: "h", gap: 8 }, v.Actions === "two" ? [btn("Export", "outline", "default", undefined, "Download"), btn("Add customer", "default", "default", undefined, "Plus")] : [btn("Add customer", "default", "default", undefined, "Plus")]),
    ]),
    anatomy: ["titles: Text", "actions: Button"],
  });
  add({
    name: "Settings Panel", level: "pattern", group: "App", source: "shadcn examples (forms): Field, Setting Row, Button, Separator",
    description: "Profile fields and notification switches with a save action.",
    build: () => F("settings panel", { dir: "v", w: 720, pad: 32, gap: 24, fill: "card", stroke: "border", radius: "xl" }, [
      F("titles", { dir: "v", w: "fill", gap: 8 }, [text("Profile", "h4"), text("This is how others will see you on the site.", "span", "muted")]),
      I("Field", { variant: { Type: "text", State: "Default" }, props: { Label: "Display name", Description: "Your public name." }, w: "fill" }),
      I("Field", { variant: { State: "Default" }, props: { Label: "Email", "Show description": false }, w: "fill", name: "Field email" }),
      I("Separator", { variant: { Orientation: "horizontal" }, w: "fill" }),
      F("titles notifications", { dir: "v", w: "fill", gap: 8 }, [text("Notifications", "h4"), text("Choose what we email you about.", "span", "muted")]),
      I("Setting Row", { variant: { Checked: "true" }, w: "fill" }),
      I("Setting Row", { variant: { Checked: "false" }, props: { Label: "Security emails", Description: "Receive emails about your account activity." }, w: "fill", name: "Setting Row security" }),
      F("actions", { dir: "h", w: "fill", gap: 8, main: "max" }, [btn("Cancel", "outline"), btn("Save changes")]),
    ]),
    anatomy: ["titles: Text", "Field x 2", "Separator", "Setting Row x 2", "actions: Button"],
  });

  // ---- marketing ---------------------------------------------------------------------------------------
  add({
    name: "Site Header", level: "pattern", group: "Marketing", source: "shadcn blocks (navbar): Text, Link, Button",
    description: "The header of a website: brand, links and actions.",
    axes: [vp, { name: "Kind", values: ["site", "shop"] }],
    build: (v) => {
      const desk = v.Viewport === "desktop";
      const brand = F("brand", { dir: "h", gap: 8, cross: "center" }, [F("mark", { dir: "h", w: 32, h: 32, radius: "lg", fill: "primary", main: "center", cross: "center" }, [G("Layers", 16, "primary-foreground")]), text("Acme", "h4")]);
      const links = v.Kind === "shop" ? ["New", "Bags", "Accessories", "Sale"] : ["Product", "Pricing", "Blog", "Docs"];
      return F("site header", { dir: "h", w: desk ? DESK : MOB, h: 64, pad: desk ? [0, 128] : [0, 16], gap: 32, cross: "center", fill: "background", stroke: "border", sides: [0, 0, 1, 0] }, desk
        ? [brand, F("links", { dir: "h", gap: 32, cross: "center" }, links.map(link)), F("spacer", { dir: "h", w: "fill", h: 8 }),
           ...(v.Kind === "shop" ? [iconBtn("Search"), iconBtn("User"), iconBtn("ShoppingCart", "outline")] : [btn("Sign in", "ghost"), btn("Get started")])]
        : [brand, F("spacer", { dir: "h", w: "fill", h: 8 }), ...(v.Kind === "shop" ? [iconBtn("ShoppingCart", "outline")] : []), iconBtn("Menu")]);
    },
    anatomy: ["brand: mark + Text", "links: Link", "actions: Button"],
  });
  add({
    name: "Hero", level: "pattern", group: "Marketing", source: "shadcn blocks (hero): Text, Button, Image",
    description: "The opening section of a landing page.",
    axes: [vp],
    build: (v) => {
      const desk = v.Viewport === "desktop";
      return section("hero", desk, [
        F("copy", { dir: "v", w: "fill", gap: 24, cross: "center" }, [
          I("Badge", { variant: { Variant: "secondary" }, props: { Label: "New: design files generated from code" } }),
          text(desk ? "Build beautiful products, faster" : "Build products faster", "h1"),
          text("A complete kit of primitives, components and patterns, in two skins and both modes.", "p", "muted"),
          F("actions", { dir: desk ? "h" : "v", gap: 16, cross: "center" }, [btn("Get started", "default", "lg", undefined, "ArrowRight"), btn("View components", "outline", "lg")]),
        ]),
        image("16:9", "fill", desk ? 592 : 192),
      ], { cross: "center" });
    },
    anatomy: ["copy: Badge, Text, Button", "Image"],
  });
  add({
    name: "Feature Grid", level: "pattern", group: "Marketing", source: "shadcn blocks (features): Text + Feature Item",
    description: "Six features in a grid.",
    axes: [vp],
    build: (v) => {
      const desk = v.Viewport === "desktop";
      const items = [["Fast by default", "Zap"], ["Accessible", "Eye"], ["Themeable", "Layers"], ["Secure", "ShieldCheck"], ["Responsive", "LayoutDashboard"], ["Documented", "FileText"]].map(([t, i]) => I("Feature Item", { props: { Title: t!, Icon: swap(i === "Zap" ? "Activity" : i!) }, w: desk ? "fill" : "fill", name: t! }));
      return section("feature grid", desk, [heading("Everything you need", "Primitives, components and patterns that work together."),
        ...(desk ? [row("row 1", items.slice(0, 3), 64), row("row 2", items.slice(3), 64)] : [F("list", { dir: "v", w: "fill", gap: 32 }, items)])]);
    },
    anatomy: ["heading: Text", "Feature Item x 6"],
  });
  add({
    name: "Pricing Section", level: "pattern", group: "Marketing", source: "shadcn blocks (pricing): Text + Pricing Card",
    description: "Three plans side by side.",
    build: () => section("pricing", true, [heading("Simple pricing", "Start for free, upgrade when your team grows."),
      row("plans", [
        I("Pricing Card", { variant: { Emphasis: "default" }, props: { Plan: "Starter", Price: "$0", Note: "For individuals." }, w: "fill", name: "Starter" }),
        I("Pricing Card", { variant: { Emphasis: "featured" }, props: { Plan: "Pro", Price: "$29", Note: "For growing teams." }, w: "fill", name: "Pro" }),
        I("Pricing Card", { variant: { Emphasis: "default" }, props: { Plan: "Enterprise", Price: "$99", Note: "For large organisations." }, w: "fill", name: "Enterprise" }),
      ], 64)], { cross: "center" }),
    anatomy: ["heading: Text", "Pricing Card x 3"],
  });
  add({
    name: "FAQ", level: "pattern", group: "Marketing", source: "shadcn blocks (faq): Text + Disclosure",
    description: "Frequently asked questions.",
    build: () => section("faq", true, [heading("Frequently asked questions", "Everything you need to know about the kit."),
      F("items", { dir: "v", w: 736, gap: 0 }, [
        I("Disclosure", { variant: { Open: "true", State: "Default" }, props: { Summary: "Can I use it in commercial projects?", Content: "Yes. The kit is MIT licensed." }, w: "fill" }),
        ...["Does it work with my code?", "How do I add my brand?", "Is there a dark mode?"].map((q) => I("Disclosure", { variant: { Open: "false", State: "Default" }, props: { Summary: q }, w: "fill", name: q })),
      ])], { cross: "center" }),
    anatomy: ["heading: Text", "Disclosure x 4"],
  });
  add({
    name: "CTA Banner", level: "pattern", group: "Marketing", source: "shadcn blocks (cta): Text + Button",
    description: "A closing call to action.",
    build: () => section("cta", true, [F("banner", { dir: "v", w: "fill", pad: 64, gap: 24, cross: "center", fill: "primary", radius: "xl" }, [
      I("Text", { variant: { Tag: "h2", Tone: "default" }, props: { Text: "Ready to start?" }, name: "title" }),
      F("actions", { dir: "h", gap: 16 }, [btn("Get started", "secondary", "lg"), btn("Contact sales", "outline", "lg")]),
    ])]),
    anatomy: ["banner: primary surface", "Text", "Button x 2"],
    derived: ["The title keeps the foreground colour of the Text primitive; a primary-foreground tone is not part of Text yet."],
  });
  add({
    name: "Blog Grid", level: "pattern", group: "Marketing", source: "shadcn blocks (blog): Text + Post Card",
    description: "The latest posts.",
    build: () => section("blog grid", true, [heading("From the blog", "Notes on design systems, code and craft.", false),
      row("row 1", [I("Post Card", { w: "fill" }), I("Post Card", { props: { Category: "Design", Title: "Atomic design in practice" }, w: "fill", name: "Post 2" }), I("Post Card", { props: { Category: "Product", Title: "Two skins, one kit" }, w: "fill", name: "Post 3" })], 64),
      row("row 2", [I("Post Card", { props: { Title: "The 8 + 4 grid explained" }, w: "fill", name: "Post 4" }), I("Post Card", { props: { Category: "Design", Title: "Tokens all the way down" }, w: "fill", name: "Post 5" }), I("Post Card", { props: { Category: "Engineering", Title: "Byte-identical builds" }, w: "fill", name: "Post 6" })], 64),
      F("more", { dir: "h", w: "fill", main: "center" }, [I("Pagination", { variant: { Pages: "few" } })])]),
    anatomy: ["heading: Text", "Post Card x 6", "Pagination"],
  });
  add({
    name: "Newsletter", level: "pattern", group: "Marketing", source: "shadcn blocks (newsletter): Text, Input, Button",
    description: "An email sign-up.",
    build: () => section("newsletter", true, [F("box", { dir: "h", w: "fill", pad: 48, gap: 48, cross: "center", fill: "muted", radius: "xl" }, [
      F("copy", { dir: "v", w: "fill", gap: 8 }, [text("Subscribe to the newsletter", "h3"), text("One email a month. No spam.", "span", "muted")]),
      F("form", { dir: "h", gap: 8 }, [I("Input", { variant: { State: "Default", Content: "Placeholder" }, props: { Value: "you@example.com", "Show icon": true, Icon: swap("Mail") }, w: 320 }), btn("Subscribe")]),
    ])]),
    anatomy: ["copy: Text", "form: Input + Button"],
  });
  add({
    name: "Site Footer", level: "pattern", group: "Marketing", source: "shadcn blocks (footer): Text, Link, Separator",
    description: "Links, legal and the brand.",
    axes: [vp],
    build: (v) => {
      const desk = v.Viewport === "desktop";
      const col = (title: string, items: string[]) => F(title, { dir: "v", gap: 16 }, [text(title, "small"), ...items.map(link)]);
      const cols = [col("Product", ["Features", "Pricing", "Changelog"]), col("Company", ["About", "Blog", "Careers"]), col("Legal", ["Privacy", "Terms", "License"])];
      return F("site footer", { dir: "v", w: desk ? DESK : MOB, pad: desk ? [64, 128] : [48, 16], gap: 32, fill: "muted" }, [
        F("top", { dir: desk ? "h" : "v", w: "fill", gap: desk ? 64 : 32 }, [F("brand", { dir: "v", w: desk ? "fill" : "fill", gap: 8 }, [text("Acme", "h4"), text("Design systems from code.", "span", "muted")]), ...cols]),
        I("Separator", { variant: { Orientation: "horizontal" }, w: "fill" }),
        text("2026 Acme Inc. All rights reserved.", "small", "muted"),
      ]);
    },
    anatomy: ["brand: Text", "columns: Text + Link", "Separator", "legal: Text"],
  });

  // ---- commerce -----------------------------------------------------------------------------------------
  add({
    name: "Filter Panel", level: "pattern", group: "Commerce", source: "shadcn blocks (filters): Text, Filter Option, Separator, Button",
    description: "Category and price filters for a catalog.",
    build: () => F("filter panel", { dir: "v", w: 224, gap: 24 }, [
      F("category", { dir: "v", w: "fill", gap: 16 }, [text("Category", "small"),
        I("Filter Option", { variant: { Checked: "true" }, w: "fill" }),
        ...[["Backpacks", "12"], ["Wallets", "18"], ["Accessories", "31"]].map(([l, c]) => I("Filter Option", { variant: { Checked: "false" }, props: { Label: l!, Count: c! }, w: "fill", name: l! }))]),
      I("Separator", { variant: { Orientation: "horizontal" }, w: "fill" }),
      F("material", { dir: "v", w: "fill", gap: 16 }, [text("Material", "small"),
        ...[["Canvas", "20"], ["Leather", "14"], ["Recycled", "9"]].map(([l, c], i) => I("Filter Option", { variant: { Checked: i === 1 ? "true" : "false" }, props: { Label: l!, Count: c! }, w: "fill", name: l! }))]),
      btn("Clear filters", "outline", "default", "fill"),
    ]),
    anatomy: ["groups: Text + Filter Option", "Separator", "Button"],
  });
  add({
    name: "Product Grid", level: "pattern", group: "Commerce", source: "shadcn blocks (product list): Text, Select, Product Card, Pagination",
    description: "A sortable grid of products.",
    axes: [vp],
    build: (v) => {
      const desk = v.Viewport === "desktop";
      const names = [["Everyday Tote", "$48.00"], ["City Backpack", "$96.00"], ["Card Wallet", "$32.00"], ["Weekender", "$148.00"], ["Belt Bag", "$56.00"], ["Laptop Sleeve", "$64.00"]];
      const cards = names.map(([n, p]) => I("Product Card", { props: { Name: n!, Price: p! }, w: "fill", name: n! }));
      const per = desk ? 3 : 2;
      const rows: FNode[] = [];
      for (let i = 0; i < cards.length; i += per) rows.push(row("row " + (i / per + 1), cards.slice(i, i + per), desk ? 32 : 16));
      return F("product grid", { dir: "v", w: desk ? 928 : 343, gap: 32 }, [
        F("toolbar", { dir: "h", w: "fill", main: "space-between", cross: "center" }, [text("128 products", "span", "muted"), I("Select", { variant: { State: "Default", Content: "Value" }, props: { Value: "Sort: Featured" }, w: desk ? 200 : 160 })]),
        ...rows,
        F("pages", { dir: "h", w: "fill", main: "center" }, [I("Pagination", { variant: { Pages: desk ? "many" : "few" } })]),
      ]);
    },
    anatomy: ["toolbar: Text + Select", "Product Card rows", "Pagination"],
  });
  add({
    name: "Product Detail", level: "pattern", group: "Commerce", source: "shadcn blocks (product page): Image, Text, Badge, Select, Button, Disclosure, Breadcrumb",
    description: "Gallery, price, options and details of one product.",
    build: () => F("product detail", { dir: "h", w: 1184, gap: 64 }, [
      F("gallery", { dir: "v", w: "fill", gap: 16 }, [image("1:1", "fill", 560), row("thumbs", [image("1:1", "fill", 128), image("1:1", "fill", 128), image("1:1", "fill", 128), image("1:1", "fill", 128)], 16)]),
      F("info", { dir: "v", w: "fill", gap: 24 }, [
        I("Breadcrumb", { variant: { Depth: "3" }, props: { Current: "Everyday Tote" } }),
        F("titles", { dir: "v", w: "fill", gap: 8 }, [text("Everyday Tote", "h2"), F("price", { dir: "h", gap: 16, cross: "center" }, [text("$48.00", "h4"), I("Badge", { variant: { Variant: "secondary" }, props: { Label: "In stock" } })])]),
        text("A roomy canvas tote with a zip pocket and leather handles. Made to carry a laptop, a lunch and a book.", "p", "muted", "fill"),
        F("options", { dir: "h", w: "fill", gap: 16 }, [
          F("colour", { dir: "v", w: "fill", gap: 8 }, [I("Label", { props: { Text: "Colour" } }), I("Select", { variant: { State: "Default", Content: "Value" }, props: { Value: "Natural" }, w: "fill" })]),
          F("quantity", { dir: "v", w: 128, gap: 8 }, [I("Label", { props: { Text: "Quantity" } }), I("Input", { variant: { State: "Default", Content: "Value" }, props: { Value: "1" }, w: "fill" })]),
        ]),
        F("actions", { dir: "h", w: "fill", gap: 8 }, [btn("Add to cart", "default", "lg", "fill", "ShoppingCart"), iconBtn("Star", "outline")]),
        F("details", { dir: "v", w: "fill" }, [
          I("Disclosure", { variant: { Open: "true", State: "Default" }, props: { Summary: "Details", Content: "Canvas body, leather handles, inner zip pocket. 40 x 36 x 12 cm." }, w: "fill" }),
          I("Disclosure", { variant: { Open: "false", State: "Default" }, props: { Summary: "Shipping and returns" }, w: "fill", name: "Disclosure shipping" }),
        ]),
      ]),
    ]),
    anatomy: ["gallery: Image", "info: Breadcrumb, Text, Badge, Label, Select, Input, Button, Disclosure"],
  });
  add({
    name: "Order Summary", level: "pattern", group: "Commerce", source: "shadcn blocks (cart summary): Text, Summary Line, Separator, Input, Button",
    description: "Totals of the order with a promo code and the checkout action.",
    axes: [{ name: "Action", values: ["checkout", "pay"] }],
    build: (v) => F("order summary", { dir: "v", w: 384, pad: 24, gap: 16, fill: "card", stroke: "border", radius: "xl" }, [
      text("Order summary", "h4"),
      I("Summary Line", { variant: { Emphasis: "default" }, w: "fill" }),
      I("Summary Line", { variant: { Emphasis: "default" }, props: { Label: "Shipping", Amount: "$8.00" }, w: "fill", name: "Shipping" }),
      I("Summary Line", { variant: { Emphasis: "default" }, props: { Label: "Tax", Amount: "$7.68" }, w: "fill", name: "Tax" }),
      I("Separator", { variant: { Orientation: "horizontal" }, w: "fill" }),
      I("Summary Line", { variant: { Emphasis: "total" }, props: { Label: "Total", Amount: "$111.68" }, w: "fill", name: "Total" }),
      F("promo", { dir: "h", w: "fill", gap: 8 }, [I("Input", { variant: { State: "Default", Content: "Placeholder" }, props: { Value: "Promo code" }, w: "fill" }), btn("Apply", "outline")]),
      btn(v.Action === "pay" ? "Pay $111.68" : "Checkout", "default", "lg", "fill", v.Action === "pay" ? "Lock" : "ArrowRight"),
    ]),
    anatomy: ["Text", "Summary Line x 4", "Separator", "promo: Input + Button", "Button"],
  });
  add({
    name: "Cart List", level: "pattern", group: "Commerce", source: "shadcn blocks (cart): Text + Cart Line + Link",
    description: "The products in the cart.",
    build: () => F("cart list", { dir: "v", w: 736, gap: 0 }, [
      text("Shopping cart", "h3"),
      I("Cart Line", { w: "fill" }),
      I("Cart Line", { props: { Name: "City Backpack", Variant: "Black / 20 L", Price: "$96.00" }, w: "fill", name: "Cart Line 2" }),
      I("Cart Line", { props: { Name: "Card Wallet", Variant: "Tan", Price: "$32.00" }, w: "fill", name: "Cart Line 3" }),
      F("more", { dir: "h", w: "fill", pad: [24, 0] }, [link("Continue shopping")]),
    ]),
    anatomy: ["Text", "Cart Line x 3", "Link"],
  });
  add({
    name: "Checkout Form", level: "pattern", group: "Commerce", source: "shadcn blocks (checkout): Text, Field, Select, Radio, Label, Separator",
    description: "Contact, shipping and payment details.",
    build: () => {
      const pair = (a: FNode, b: FNode) => row("pair", [a, b], 16);
      const field = (label: string, _value: string) => I("Field", { variant: { Type: label === "Email" ? "email" : "text", State: "Default" }, props: { Label: label, "Show description": false }, w: "fill", name: label });
      const method = (label: string, on: boolean) => F(label, { dir: "h", w: "fill", gap: 8, cross: "center" }, [I("Radio", { variant: { Checked: on ? "true" : "false", State: "Default" } }), I("Label", { props: { Text: label } })]);
      return F("checkout form", { dir: "v", w: 736, gap: 24 }, [
        text("Contact", "h4"), field("Email", "you@example.com"),
        I("Separator", { variant: { Orientation: "horizontal" }, w: "fill" }),
        text("Shipping address", "h4"),
        pair(field("First name", "Jane"), field("Last name", "Doe")),
        field("Address", "1 Market Street"),
        pair(field("City", "San Francisco"), F("country", { dir: "v", w: "fill", gap: 8 }, [I("Label", { props: { Text: "Country" } }), I("Select", { variant: { State: "Default", Content: "Value" }, props: { Value: "United States" }, w: "fill" })])),
        I("Separator", { variant: { Orientation: "horizontal" }, w: "fill" }),
        text("Payment", "h4"),
        F("methods", { dir: "v", w: "fill", gap: 16 }, [method("Card", true), method("PayPal", false), method("Bank transfer", false)]),
        pair(field("Card number", "4242 4242 4242 4242"), field("Expiry", "12 / 28")),
      ]);
    },
    anatomy: ["Text", "Field", "Select", "Radio + Label", "Separator"],
  });
  return defs;
}
