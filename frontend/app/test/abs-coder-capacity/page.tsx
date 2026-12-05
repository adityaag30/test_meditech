import type { Metadata } from "next";
import { CoderCapacityScreen } from "@/components/CoderCapacityRoutines";

export const metadata: Metadata = { title: "ABS Coder Capacity" };

export default function AbsCoderCapacityPage() {
  return <CoderCapacityScreen view="turnaround" />;
}
