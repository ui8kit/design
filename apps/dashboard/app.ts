import type { AppDef } from "../../packages/file";
import { DASHBOARD_SCREENS } from "../../packages/screens/apps";

export default {
  id: "dashboard",
  title: "UI8Kit Dashboard",
  description: "An admin app on the UI8Kit kit: overview, a customers table and settings.",
  screens: DASHBOARD_SCREENS,
  themes: { screen: "Overview", viewport: "desktop" },
} satisfies AppDef;
