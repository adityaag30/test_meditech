import type { Metadata } from "next";
import { CoderCapacityScreen } from "@/components/CoderCapacityRoutines";

export const metadata: Metadata = { title: "ABS Coder Capacity - Other Productivity Statistics" };

export default function OtherProductivityStatisticsPage() {
  return <CoderCapacityScreen view="other-productivity" />;
}
