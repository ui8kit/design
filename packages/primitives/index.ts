// Level 1, Primitives (atoms): the 19 UI8Kit codegen primitives plus Slot (and the Select option part).
// Structure, props and states come from sources/codegen; the look from the shadcn recipes (sources/shadcn),
// resolved by tw() under the UI8Kit rules. Atoms reference only foundations (Icon/* glyphs).
import type { ComponentDef, PropRow } from "../core/kit";
import { F, G, T, type FNode, type FrameOpts } from "../core/node";
import { cvaClasses, type Recipe } from "../adapters/shadcn-recipes/recipes";
import { tw, type State } from "../adapters/shadcn-recipes/tw";
import { Codegen, defaultMapping } from "../adapters/codegen-reader";

export const GLYPHS = ["Plus", "Check", "ArrowRight", "Download", "Search", "Info", "Mail", "User", "Settings", "Star", "Bell", "ChevronDown", "ChevronRight", "X", "Trash2", "Pencil", "Copy", "Upload"].map((n) => "Icon/" + n);
const ctlStates = (...s: string[]) => ({ name: "State", values: s });
const st = (v: Record<string, string>) => (v.State ?? "Default").toLowerCase() as State;

/** merge resolved recipe frame options with structural overrides */
const fo = (classes: string, scope: "control" | "layout", state: State, extra: FrameOpts = {}) => {
  const r = tw(classes, scope, state);
  return { frame: { ...r.frame, ...extra }, text: r.text, icon: r.icon, notes: r.notes };
};

export interface PrimitiveCtx { recipes: Record<string, Recipe>; codegen: Codegen }

/** the props table of a codegen part, with per-primitive Figma mappings */
function propsTable(cg: Codegen, dir: string, map: Record<string, string>, part?: string): PropRow[] {
  return cg.part(dir, part).props.map((p) => ({ name: p.name, type: p.type + (p.enum ? " (" + p.enum.join(" | ") + ")" : ""), figma: map[p.name] ?? defaultMapping(p), docs: p.docs }));
}

export function primitives({ recipes: R, codegen: cg }: PrimitiveCtx): ComponentDef[] {
  const src = (dir: string, shadcn: string) => "codegen bricks/" + dir + " (structure, props) + shadcn " + shadcn + " (look)";
  const ex = (dir: string) => cg.examples(dir).map((e) => ({ name: e.name, props: e.props }));
  const defs: ComponentDef[] = [];

  // ---- Box -----------------------------------------------------------------------------------------
  const SURF: Record<string, FrameOpts> = {
    plain: { stroke: { token: "border" }, dashed: true },
    card: { fill: "card", stroke: "border", radius: "xl", effect: "shadow-sm" },
    muted: { fill: "muted", radius: "lg" },
    popover: { fill: "popover", stroke: "border", radius: "md", effect: "shadow-md" },
  };
  defs.push({
    name: "Box", level: "primitive", group: "Layout", source: src("box", "card / popover surfaces"),
    description: cg.get("box").docs, axes: [{ name: "Surface", values: Object.keys(SURF) }],
    build: (v) => F("box", { dir: "v", w: 192, h: 96, pad: 16, gap: 8, ...SURF[v.Surface!]! }),
    anatomy: ["box: the structural element (Tag: div, section, article, ...)"],
    propsTable: propsTable(cg, "box", { Tag: "code only (the element); Surface variant shows the token surfaces used by components" }),
    examples: ex("box"), derived: ["Box has no look of its own; the Surface variant shows the shadcn surfaces (card, popover, muted) the kit uses."],
  });

  // ---- Text ----------------------------------------------------------------------------------------
  const TAGS: Record<string, [any, any, boolean?]> = {
    h1: ["4xl", "bold"], h2: ["3xl", "semibold"], h3: ["2xl", "semibold"], h4: ["xl", "semibold"],
    p: ["base", "normal"], span: ["sm", "normal"], small: ["xs", "medium"], code: ["sm", "normal", true],
  };
  defs.push({
    name: "Text", level: "primitive", group: "Typography", source: "codegen bricks/text + shadcn typography (h1-h4, p, small, code)",
    description: cg.get("text").docs, axes: [{ name: "Tag", values: Object.keys(TAGS) }, { name: "Tone", values: ["default", "muted"] }, { name: "Width", values: ["hug", "fill"] }],
    properties: [{ name: "Text", type: "text", ref: "text", default: "The quick brown fox" }],
    build: (v) => { const [size, weight, mono] = TAGS[v.Tag!]!; const fill = v.Width === "fill"; return F("text", { dir: "h", w: fill ? 320 : "hug" }, [T("The quick brown fox", "text", { size, weight, mono, color: v.Tone === "muted" ? "muted-foreground" : "foreground", ref: "text", w: fill ? "fill" : undefined })]); },
    anatomy: ["text: one text layer with the text style of its tag"],
    propsTable: propsTable(cg, "text", { Tag: "variant property Tag (subset with a distinct style: h1-h4, p, span, small, code)" }),
    examples: ex("text"), columns: 4,
    derived: ["Width=fill wraps the text to the width of the instance (use it with a filling instance)."],
  });

  // ---- Button --------------------------------------------------------------------------------------
  const bv = R.button!.cva.buttonVariants!;
  const BV = ["default", "secondary", "outline", "ghost", "destructive", "link"];
  const BS = ["sm", "default", "lg", "icon"];
  // UI8Kit control heights on the 8 px grid: sm 32, default 40, lg 48 (shadcn h-8 / h-9 / h-10 move up one step)
  const CONTROL_H: Record<string, number> = { sm: 32, default: 40, lg: 48, icon: 40 };
  defs.push({
    name: "Button", level: "primitive", group: "Actions", source: src("button", "button (buttonVariants)"),
    description: cg.get("button").docs,
    axes: [{ name: "Variant", values: BV }, { name: "Size", values: BS }, ctlStates("Default", "Hover", "Focus", "Pressed", "Disabled")],
    properties: [
      { name: "Label", type: "text", ref: "label", default: "Button" },
      { name: "Show icon", type: "boolean", ref: "icon-show", default: false },
      { name: "Icon", type: "instanceSwap", ref: "icon-swap", default: "Icon/Plus", preferred: GLYPHS },
    ],
    when: (v) => !(v.Variant === "link" && v.Size === "icon"),
    build: (v) => {
      const state = st(v);
      const r = fo(cvaClasses(bv, { variant: v.Variant!, size: v.Size! }), "control", state);
      const color = r.text.color ?? "foreground";
      const icon = v.Size === "icon";
      const frame: FrameOpts = { ...r.frame, dir: "h", main: "center", cross: "center", h: CONTROL_H[v.Size!] };
      if (icon) frame.w = CONTROL_H.icon; else frame.w = "hug";
      if (state === "pressed" && !frame.fill) frame.fill = "accent";
      return F("button", frame, [
        G("Plus", 16, color, icon ? "icon-swap" : ["icon-show", "icon-swap"]),
        ...(icon ? [] : [T("Button", "label", { size: r.text.size ?? "sm", weight: r.text.weight ?? "medium", color, ref: "label", underline: r.text.underline })]),
      ].map((n, i) => (i === 0 && !icon ? { ...n, props: { ...n.props, visible: false } } : n)));
    },
    anatomy: ["button: auto layout, height from the size recipe", "icon: Icon/* glyph (Show icon, Icon swap)", "label: text (Label)"],
    propsTable: propsTable(cg, "button", { Type: "code only (button type)", Href: "code only (anchor mode; looks the same)", Disabled: "State=Disabled", Pressed: "State=Pressed", Expanded: "code only (aria-expanded)" }),
    examples: ex("button"),
    derived: ["Variant and Size come from shadcn buttonVariants; codegen has no visual axes for Button.", "State=Pressed has no shadcn recipe: hover classes plus the accent fill of the toggle recipe.", "Sizes xs and icon-xs/sm/lg are not drawn. Heights follow the UI8Kit 8 px grid: sm 32, default 40, lg 48, icon 40 x 40 (shadcn uses 32, 36, 40)."],
  });

  // ---- Link ----------------------------------------------------------------------------------------
  const linkCls = bv.variants.variant!.link!;
  defs.push({
    name: "Link", level: "primitive", group: "Actions", source: src("link", "button variant=link"),
    description: cg.get("link").docs, axes: [ctlStates("Default", "Hover", "Focus")],
    properties: [{ name: "Label", type: "text", ref: "label", default: "Read the docs" }, { name: "External", type: "boolean", ref: "ext", default: false }],
    build: (v) => {
      const r = fo(linkCls, "control", st(v));
      const ring = st(v) === "focus" ? { effect: "ring/focus", radius: "sm" as const } : {};
      return F("link", { dir: "h", gap: 8, cross: "center", ...ring }, [
        T("Read the docs", "label", { size: "sm", weight: "medium", color: r.text.color ?? "primary", underline: r.text.underline, ref: "label" }),
        { ...G("ExternalLink", 12, "primary", "ext"), props: { width: 12, height: 12, visible: false } },
      ]);
    },
    anatomy: ["label: text (Label)", "icon: external-link glyph (External)"],
    propsTable: propsTable(cg, "link", { External: "boolean property External", Target: "code only", Rel: "code only" }),
    examples: ex("link"),
  });

  // ---- Icon ----------------------------------------------------------------------------------------
  const ISIZE: Record<string, number> = { xs: 12, sm: 16, md: 20, lg: 24, xl: 32 };
  defs.push({
    name: "Icon", level: "primitive", group: "Media", source: "codegen bricks/icon + Lucide",
    description: cg.get("icon").docs, axes: [{ name: "Size", values: Object.keys(ISIZE), default: "sm" }],
    properties: [{ name: "Glyph", type: "instanceSwap", ref: "glyph", default: "Icon/Info", preferred: GLYPHS }],
    build: (v) => F("icon", { dir: "h", w: ISIZE[v.Size!]!, h: ISIZE[v.Size!]!, main: "center", cross: "center" }, [G("Info", ISIZE[v.Size!]!, "foreground", "glyph")]),
    anatomy: ["icon: a square frame", "glyph: Icon/* instance (Glyph swap)"],
    propsTable: propsTable(cg, "icon", { Size: "variant property Size (12, 16, 20, 24, 32 px)", Label: "code only (accessible name)" }),
    examples: ex("icon"),
  });

  // ---- Image ---------------------------------------------------------------------------------------
  const RATIO: Record<string, [number, number]> = { "1:1": [192, 192], "4:3": [256, 192], "16:9": [256, 144] };
  defs.push({
    name: "Image", level: "primitive", group: "Media", source: "codegen bricks/image (placeholder fill)",
    description: cg.get("image").docs, axes: [{ name: "Ratio", values: Object.keys(RATIO) }],
    build: (v) => F("image", { dir: "h", w: RATIO[v.Ratio!]![0], h: RATIO[v.Ratio!]![1], fill: "muted", radius: "md", main: "center", cross: "center", clip: true }, [G("Image", 24, "muted-foreground")]),
    anatomy: ["image: a frame with a muted placeholder fill; replace the fill with an image fill"],
    propsTable: propsTable(cg, "image", { Alt: "code only (alt text)" }),
    examples: ex("image"),
  });

  // ---- Label ---------------------------------------------------------------------------------------
  defs.push({
    name: "Label", level: "primitive", group: "Forms", source: src("label", "label"),
    description: cg.get("label").docs, axes: [ctlStates("Default", "Disabled")],
    properties: [{ name: "Text", type: "text", ref: "text", default: "Email" }],
    build: (v) => F("label", { dir: "h", gap: 8, cross: "center", opacity: v.State === "Disabled" ? 0.5 : 1 }, [T("Email", "text", { size: "sm", weight: "medium", ref: "text" })]),
    anatomy: ["text: text-sm medium (Text)"], propsTable: propsTable(cg, "label", { For: "code only" }), examples: ex("label"),
  });

  // ---- Input, Textarea, Select ------------------------------------------------------------------------
  const field = (dir: string, slot: string, rec: Recipe, h: number, multi: boolean) => (v: Record<string, string>) => {
    const s = st(v);
    const r = fo(rec.slots[slot]!, "control", s);
    const filled = v.Content === "Value";
    const frame: FrameOpts = { ...r.frame, dir: "h", w: 240, h, gap: 8, cross: multi ? "min" : "center", fill: r.frame.fill ?? "background" };
    if (s === "invalid") { frame.stroke = "destructive"; frame.effect = "ring/invalid"; }
    if (s === "focus") { frame.stroke = "ring"; frame.effect = "ring/focus"; }
    const kids: FNode[] = [];
    if (dir === "input") kids.push({ ...G("Search", 16, "muted-foreground", ["icon-show", "icon-swap"]), props: { width: 16, height: 16, visible: false } });
    kids.push(T(filled ? (multi ? "A short message that wraps onto a second line." : "name@example.com") : (multi ? "Type your message here." : "Placeholder"), "value", { size: "sm", color: filled ? "foreground" : "muted-foreground", w: "fill", ref: "value" }));
    if (dir === "select") kids.push({ ...G("ChevronDown", 16, "muted-foreground"), name: "chevron" });
    return F(dir, frame, kids);
  };
  const fieldAxes = [ctlStates("Default", "Focus", "Invalid", "Disabled"), { name: "Content", values: ["Placeholder", "Value"] }];
  defs.push({
    name: "Input", level: "primitive", group: "Forms", source: src("input", "input"), description: cg.get("input").docs, axes: fieldAxes,
    properties: [{ name: "Value", type: "text", ref: "value", default: "Placeholder" }, { name: "Show icon", type: "boolean", ref: "icon-show", default: false }, { name: "Icon", type: "instanceSwap", ref: "icon-swap", default: "Icon/Search", preferred: GLYPHS }],
    build: field("input", "input", R.input!, 40, false),
    anatomy: ["input: bordered field, 40 px (shadcn h-9 moved to the 8 px grid)", "icon: optional leading glyph", "value: placeholder or value text"],
    propsTable: propsTable(cg, "input", { Type: "code only (the look is the same for text, email, password, ...)", Disabled: "State=Disabled", AriaInvalid: "State=Invalid", Value: "Content=Value + text property Value", Placeholder: "Content=Placeholder + text property Value", Required: "code only", ReadOnly: "code only" }),
    examples: ex("input"), derived: ["text-base md:text-sm: the kit is drawn at desktop width, so text-sm.", "w-full: the component is 240 px wide; instances stretch it."],
  });
  defs.push({
    name: "Textarea", level: "primitive", group: "Forms", source: src("textarea", "textarea"), description: cg.get("textarea").docs, axes: fieldAxes,
    properties: [{ name: "Value", type: "text", ref: "value", default: "Type your message here." }],
    build: field("textarea", "textarea", R.textarea!, 80, true),
    anatomy: ["textarea: bordered field, min-h-16 (64 px) drawn at 80 px", "value: placeholder or value text"],
    propsTable: propsTable(cg, "textarea", { Disabled: "State=Disabled", AriaInvalid: "State=Invalid", Value: "Content=Value + text property Value" }),
    examples: ex("textarea"), derived: ["min-h-16 is drawn 80 px high to show two lines."],
  });
  defs.push({
    name: "Select", level: "primitive", group: "Forms", source: src("select", "select (select-trigger)"), description: cg.get("select").docs, axes: fieldAxes,
    properties: [{ name: "Value", type: "text", ref: "value", default: "Select a fruit" }],
    build: field("select", "select-trigger", R.select!, 40, false),
    anatomy: ["select: bordered trigger, 40 px", "value: placeholder or selected option", "chevron: chevron-down glyph"],
    propsTable: propsTable(cg, "select", { Disabled: "State=Disabled", AriaInvalid: "State=Invalid", Value: "Content=Value + text property Value", Options: "Select Option instances in a menu", Multiple: "code only" }),
    examples: ex("select"), derived: ["UI8Kit renders the native select (rule 02); the chevron is drawn to show the closed control."],
  });
  defs.push({
    name: "Select Option", level: "primitive", group: "Forms", source: src("select", "select (select-item)"), description: cg.part("select", "SelectOption").docs ?? "An option of a Select.",
    axes: [ctlStates("Default", "Hover", "Selected", "Disabled")],
    properties: [{ name: "Label", type: "text", ref: "label", default: "Apple" }],
    build: (v) => {
      const s = v.State!;
      const r = fo(R.select!.slots["select-item"]!, "control", s === "Hover" ? "focus" : "default");
      return F("option", { ...r.frame, dir: "h", w: 200, h: 32, gap: 8, cross: "center", main: "space-between", fill: s === "Hover" ? "accent" : undefined, opacity: s === "Disabled" ? 0.5 : 1 }, [
        T("Apple", "label", { size: "sm", color: s === "Hover" ? "accent-foreground" : "popover-foreground", ref: "label" }),
        { ...G("Check", 16, "foreground"), props: { width: 16, height: 16, visible: s === "Selected" } },
      ]);
    },
    anatomy: ["option: a row, h 32", "label: text (Label)", "check: shown when selected"],
    propsTable: propsTable(cg, "select", { Selected: "State=Selected", Disabled: "State=Disabled", Value: "code only" }, "SelectOption"),
    examples: [], derived: ["focus:bg-accent of select-item is drawn as State=Hover.", "py-1.5 pr-8 pl-2 -> a fixed 32 px row with 8 px sides."],
  });

  // ---- Checkbox, Radio, Switch -----------------------------------------------------------------------
  const markStates = [{ name: "Checked", values: ["false", "true"] }, ctlStates("Default", "Focus", "Invalid", "Disabled")];
  const markFrame = (cls: string, v: Record<string, string>, round: boolean): FrameOpts => {
    const s = st(v);
    const r = fo(cls, "control", s);
    const on = v.Checked === "true";
    const f: FrameOpts = { ...r.frame, dir: "h", w: 16, h: 16, main: "center", cross: "center", radius: round ? "full" : "sm", fill: on && !round ? "primary" : "background", stroke: on ? "primary" : "input" };
    if (s === "focus") { f.stroke = "ring"; f.effect = "ring/focus"; }
    if (s === "invalid") { f.stroke = "destructive"; f.effect = "ring/invalid"; }
    return f;
  };
  defs.push({
    name: "Checkbox", level: "primitive", group: "Forms", source: src("checkbox", "checkbox"), description: cg.get("checkbox").docs, axes: markStates,
    build: (v) => F("checkbox", markFrame(R.checkbox!.slots.checkbox!, v, false), v.Checked === "true" ? [G("Check", 12, "primary-foreground")] : []),
    anatomy: ["checkbox: 16 px box", "check: check glyph when checked"],
    propsTable: propsTable(cg, "checkbox", { Checked: "variant property Checked", Disabled: "State=Disabled", AriaInvalid: "State=Invalid" }),
    examples: ex("checkbox"), derived: ["rounded-[4px] (arbitrary) -> radius-sm.", "the check glyph size-3.5 (14 px, half step) -> 12 px."], columns: 4,
  });
  defs.push({
    name: "Radio", level: "primitive", group: "Forms", source: src("radio", "radio-group (radio-group-item)"), description: cg.get("radio").docs, axes: markStates,
    build: (v) => F("radio", markFrame(R["radio-group"]!.slots["radio-group-item"]!, v, true), v.Checked === "true" ? [F("dot", { dir: "h", w: 8, h: 8, radius: "full", fill: "primary" })] : []),
    anatomy: ["radio: 16 px circle", "dot: 8 px primary dot when checked"],
    propsTable: propsTable(cg, "radio", { Checked: "variant property Checked", Disabled: "State=Disabled", AriaInvalid: "State=Invalid" }),
    examples: ex("radio"), columns: 4,
  });
  defs.push({
    name: "Switch", level: "primitive", group: "Forms", source: src("switch", "switch"), description: cg.get("switch").docs,
    axes: [{ name: "Checked", values: ["false", "true"] }, ctlStates("Default", "Focus", "Disabled")],
    build: (v) => {
      const s = st(v);
      const on = v.Checked === "true";
      const f: FrameOpts = { dir: "h", w: 40, h: 24, pad: 4, radius: "full", fill: on ? "primary" : "input", main: on ? "max" : "min", cross: "center", effect: s === "focus" ? "ring/focus" : "shadow-xs", opacity: s === "disabled" ? 0.5 : 1 };
      return F("switch", f, [F("thumb", { dir: "h", w: 16, h: 16, radius: "full", fill: "background" })]);
    },
    anatomy: ["switch: the track", "thumb: 16 px knob"],
    propsTable: propsTable(cg, "switch", { Checked: "variant property Checked", Disabled: "State=Disabled" }),
    examples: ex("switch"), derived: ["h-[1.15rem] w-8 (arbitrary 18.4 x 32 px) -> a 24 x 40 px track with 4 px padding, on the 4 px control grid."], columns: 3,
  });

  // ---- Meter, Progress ----------------------------------------------------------------------------------
  const bar = (w: number, color: string) => F("track", { dir: "h", w: 192, h: 8, radius: "full", fill: { token: "primary", alpha: 0.2 }, clip: true }, [F("indicator", { dir: "h", w: Math.max(w, 0) || 0, h: 8, radius: "full", fill: color })].filter((n) => (n.props.width ?? 0) > 0));
  defs.push({
    name: "Progress", level: "primitive", group: "Feedback", source: src("progress", "progress"), description: cg.get("progress").docs,
    axes: [{ name: "Value", values: ["0", "25", "50", "75", "100"] }],
    build: (v) => bar((192 * Number(v.Value)) / 100, "primary"),
    anatomy: ["track: h-2 bg-primary/20", "indicator: bg-primary, width = value"], propsTable: propsTable(cg, "progress", {}), examples: ex("progress"),
  });
  const LEVEL: Record<string, [number, string]> = { low: [48, "destructive"], medium: [96, "chart-4"], optimum: [160, "primary"] };
  defs.push({
    name: "Meter", level: "primitive", group: "Feedback", source: "codegen bricks/meter + the shadcn progress recipe", description: cg.get("meter").docs,
    axes: [{ name: "Level", values: Object.keys(LEVEL) }],
    build: (v) => bar(LEVEL[v.Level!]![0], LEVEL[v.Level!]![1]),
    anatomy: ["track: as Progress", "indicator: coloured by the low / high / optimum range"], propsTable: propsTable(cg, "meter", {}), examples: ex("meter"),
    derived: ["shadcn has no meter: the progress recipe, with destructive / chart-4 / primary for the low, medium and optimum ranges."],
  });

  // ---- Separator --------------------------------------------------------------------------------------
  defs.push({
    name: "Separator", level: "primitive", group: "Layout", source: src("separator", "separator"), description: cg.get("separator").docs,
    axes: [{ name: "Orientation", values: ["horizontal", "vertical"] }],
    // the hairline sits in an 8 px band, so a separator in a stack keeps every size on the 8 px grid
    build: (v) => v.Orientation === "horizontal"
      ? F("separator", { dir: "v", w: 192, h: 8, pad: [4, 0, 0, 0] }, [F("line", { dir: "h", w: "fill", h: 1, fill: "border" })])
      : F("separator", { dir: "h", w: 8, h: 48, pad: [0, 0, 0, 4] }, [F("line", { dir: "h", w: 1, h: "fill", fill: "border" })]),
    anatomy: ["separator: an 8 px band (the layout size)", "line: a 1 px hairline, bg-border, 4 px into the band"],
    derived: ["The 1 px line is drawn inside an 8 px band so stacks with a separator stay on the 8 px grid."],
    propsTable: propsTable(cg, "separator", { Orientation: "variant property Orientation", Decorative: "code only (role)" }), examples: ex("separator"),
  });

  // ---- Disclosure ----------------------------------------------------------------------------------------
  defs.push({
    name: "Disclosure", level: "primitive", group: "Disclosure", source: src("disclosure", "accordion (accordion-item)"), description: cg.get("disclosure").docs,
    axes: [{ name: "Open", values: ["false", "true"] }, ctlStates("Default", "Hover", "Focus")],
    properties: [{ name: "Summary", type: "text", ref: "summary", default: "Is it accessible?" }, { name: "Content", type: "text", ref: "content", default: "Yes. It uses the native details and summary elements." }],
    build: (v) => {
      const s = st(v), open = v.Open === "true";
      return F("disclosure", { dir: "v", w: 320, stroke: "border", sides: [0, 0, 1, 0] }, [
        F("summary", { dir: "h", w: "fill", pad: [16, 0], gap: 16, main: "space-between", cross: "min", radius: "md", effect: s === "focus" ? "ring/focus" : undefined }, [
          T("Is it accessible?", "summary", { size: "sm", weight: "medium", w: "fill", underline: s === "hover", ref: "summary" }),
          { ...G(open ? "ChevronUp" : "ChevronDown", 16, "muted-foreground"), name: "chevron" },
        ]),
        ...(open ? [F("content", { dir: "v", w: "fill", pad: [0, 0, 16, 0] }, [T("Yes. It uses the native details and summary elements.", "content", { size: "sm", w: "fill", ref: "content" })])] : []),
      ]);
    },
    anatomy: ["disclosure: item with a bottom border", "summary: trigger row with a chevron", "content: shown when open"],
    propsTable: [...propsTable(cg, "disclosure", { Open: "variant property Open" }), ...propsTable(cg, "disclosure", {}, "Summary")],
    examples: ex("disclosure"), columns: 3,
  });

  // ---- Dialog -------------------------------------------------------------------------------------------
  defs.push({
    name: "Dialog", level: "primitive", group: "Overlays", source: src("dialog", "dialog (dialog-content)"), description: cg.get("dialog").docs,
    axes: [{ name: "Size", values: ["sm", "md"] }],
    properties: [{ name: "Title", type: "text", ref: "title", default: "Edit profile" }, { name: "Description", type: "text", ref: "description", default: "Make changes to your profile here. Click save when you are done." }, { name: "Show close", type: "boolean", ref: "close", default: true }],
    build: (v) => {
      const r = fo(R.dialog!.slots["dialog-portal"]!, "layout", "default");
      return F("dialog", { dir: "v", w: v.Size === "sm" ? 384 : 512, pad: 24, gap: 16, fill: "background", stroke: "border", radius: "lg", effect: r.frame.effect ?? "shadow-lg" }, [
        F("header", { dir: "h", w: "fill", gap: 16, main: "space-between", cross: "min" }, [
          F("titles", { dir: "v", w: "fill", gap: 8 }, [
            T("Edit profile", "title", { size: "lg", weight: "semibold", w: "fill", ref: "title" }),
            T("Make changes to your profile here. Click save when you are done.", "description", { size: "sm", color: "muted-foreground", w: "fill", ref: "description" }),
          ]),
          { ...G("X", 16, "muted-foreground", "close"), name: "close" },
        ]),
        F("body", { dir: "v", w: "fill", h: 64, stroke: "border", dashed: true, radius: "md" }),
      ]);
    },
    anatomy: ["dialog: dialog-content surface", "header: title, description, close glyph", "body: the area a component fills (see Components / Dialog)"],
    propsTable: propsTable(cg, "dialog", { Open: "code only (drawn open)" }), examples: ex("dialog"),
    derived: ["The overlay (bg-black/50) is not part of the atom; templates draw it with the overlay token.", "max-w-lg (512 px) is Size=md; Size=sm is 384 px."],
  });

  // ---- Form -----------------------------------------------------------------------------------------------
  defs.push({
    name: "Form", level: "primitive", group: "Forms", source: "codegen bricks/form (layout only)", description: cg.get("form").docs,
    axes: [{ name: "Layout", values: ["stacked", "inline"] }],
    build: (v) => {
      const area = (n: number) => F("field " + n, { dir: "h", w: v.Layout === "stacked" ? "fill" : 144, h: 40, stroke: "border", dashed: true, radius: "md" });
      return F("form", { dir: v.Layout === "stacked" ? "v" : "h", w: v.Layout === "stacked" ? 320 : "hug", gap: v.Layout === "stacked" ? 24 : 8 }, [area(1), area(2), area(3)]);
    },
    anatomy: ["form: stacked (gap 24) or inline (gap 8) rows of fields"],
    propsTable: propsTable(cg, "form", { Method: "code only" }), examples: ex("form"),
    derived: ["The form element has no look; the kit draws its spacing rhythm."],
  });

  // ---- Slot -----------------------------------------------------------------------------------------------
  defs.push({
    name: "Slot", level: "primitive", group: "Layout", source: "codegen slot (the children placeholder of every brick)",
    description: "A placeholder for content in templates: resize it and replace it with the real content in a screen.",
    properties: [{ name: "Name", type: "text", ref: "name", default: "Content" }],
    build: () => F("slot", { dir: "h", w: 320, h: 160, fill: { token: "muted", alpha: 0.5 }, stroke: "border", dashed: true, radius: "lg", main: "center", cross: "center" }, [T("Content", "name", { size: "xs", weight: "medium", color: "muted-foreground", ref: "name" })]),
    anatomy: ["slot: dashed placeholder", "name: what goes here (Name)"],
    propsTable: [{ name: "children", type: "slot", figma: "the Slot component; resize the instance" }], examples: [],
  });

  return defs;
}
