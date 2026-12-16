// Shorthands for placing the kit's primitives in components, patterns and screens.
import { I } from "./node";

export const swap = (icon: string) => "@component:Icon/" + icon;
export const text = (t: string, tag = "span", tone = "default", w?: "fill") =>
  I("Text", { variant: { Tag: tag, Tone: tone, Width: w ? "fill" : "hug" }, props: { Text: t }, name: t.slice(0, 24), w });
export const btn = (label: string, variant = "default", size = "default", w?: "fill", icon?: string) =>
  I("Button", { variant: { Variant: variant, Size: size, State: "Default" }, props: icon ? { Label: label, "Show icon": true, Icon: swap(icon) } : { Label: label }, name: "button " + label, w });
export const iconBtn = (icon: string, variant = "ghost") =>
  I("Button", { variant: { Variant: variant, Size: "icon", State: "Default" }, props: { Icon: swap(icon) }, name: "button " + icon });
export const link = (label: string) => I("Link", { variant: { State: "Default" }, props: { Label: label }, name: label });
export const image = (ratio: "1:1" | "4:3" | "16:9", w?: number | "fill", h?: number | "fill") => I("Image", { variant: { Ratio: ratio }, w, h, name: "image" });
