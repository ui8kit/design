import type { AppDef } from "../../packages/file";
import { MARKETING_SCREENS } from "../../packages/screens/apps";

export default {
  id: "marketing",
  title: "UI8Kit Marketing",
  description: "A website on the UI8Kit kit: landing, pricing and blog.",
  screens: MARKETING_SCREENS,
  themes: { screen: "Landing", viewport: "desktop" },
} satisfies AppDef;
