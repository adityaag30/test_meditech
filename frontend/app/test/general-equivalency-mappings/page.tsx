import type { Metadata } from "next";
import { GemsScreen } from "@/components/Gems";

export const metadata: Metadata = { title: "General Equivalency Mappings (GEMs)" };

export default function GeneralEquivalencyMappingsPage() {
  return <GemsScreen />;
}
