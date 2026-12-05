import type { Metadata } from "next";
import { StatisticalDesktop } from "@/components/StatisticalDesktop";

export const metadata: Metadata = { title: "Abstracting Statistical Desktop" };

export default function AbstractingStatisticalDesktopPage() {
  return <StatisticalDesktop />;
}
