import type { Metadata } from "next";
import { RecalculateCapacityScreen } from "@/components/CoderCapacityRoutines";

export const metadata: Metadata = { title: "Recalculate Capacity" };

export default function RecalculateCapacityPage() {
  return <RecalculateCapacityScreen />;
}
