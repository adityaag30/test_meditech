import type { Metadata } from "next";
import { MainMenuScreen } from "@/components/MainMenu";
import { getDefinition } from "@/lib/dictionaries";
import { MAIN_MENU, resolveMenu } from "@/lib/mainMenu";

export const metadata: Metadata = { title: "Main Menu" };

export default function MainMenuPage() {
  const menu = resolveMenu(MAIN_MENU, (slug) => Boolean(getDefinition(slug)));
  return <MainMenuScreen menu={menu} />;
}
