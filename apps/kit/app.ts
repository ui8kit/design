import type { AppDef } from "../../packages/file";
import { KIT_SCREENS } from "../../packages/screens";

export default {
  id: "kit",
  title: "UI8Kit Design Kit",
  description: "The reference kit of atomic design: foundations, primitives, components, patterns, templates and screens, in two skins with light and dark modes.",
  screens: KIT_SCREENS,
  themes: { screen: "Dashboard", viewport: "desktop" },
} satisfies AppDef;
