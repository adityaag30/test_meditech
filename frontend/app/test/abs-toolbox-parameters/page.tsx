import type { Metadata } from "next";
import { ToolboxScreen } from "@/components/Parameters";

export const metadata: Metadata = { title: "ABS Toolbox Parameters" };

export default function AbsToolboxParametersPage() {
  return <ToolboxScreen />;
}
