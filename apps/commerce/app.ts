import type { AppDef } from "../../packages/file";
import { COMMERCE_SCREENS } from "../../packages/screens/apps";

export default {
  id: "commerce",
  title: "UI8Kit Commerce",
  description: "A store on the UI8Kit kit: catalog, product, cart and checkout.",
  screens: COMMERCE_SCREENS,
  themes: { screen: "Catalog", viewport: "desktop" },
} satisfies AppDef;
