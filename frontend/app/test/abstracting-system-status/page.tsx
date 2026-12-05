import type { Metadata } from "next";
import { SystemStatusScreen } from "@/components/SystemStatus";

export const metadata: Metadata = { title: "Abstracting System Status" };

export default function AbstractingSystemStatusPage() {
  return <SystemStatusScreen />;
}
