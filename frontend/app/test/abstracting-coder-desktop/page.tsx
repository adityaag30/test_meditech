import type { Metadata } from "next";
import { CoderDesktopScreen, HomeWorklists } from "@/components/CoderDesktop";

export const metadata: Metadata = { title: "Abstracting Coder Desktop" };

export default function AbstractingCoderDesktopPage() {
  return (
    <CoderDesktopScreen>
      <HomeWorklists />
    </CoderDesktopScreen>
  );
}
