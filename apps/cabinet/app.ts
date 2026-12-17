import type { AppDef } from "../../packages/file";
import { CABINET_SCREENS } from "../../packages/screens/cabinet";

export default {
  id: "cabinet",
  title: "UI8Kit Cabinet",
  description: "A personal cabinet on the UI8Kit kit: widgets, a Kanban board and a calendar.",
  screens: CABINET_SCREENS,
  themes: { screen: "Cabinet", viewport: "desktop" },
} satisfies AppDef;
