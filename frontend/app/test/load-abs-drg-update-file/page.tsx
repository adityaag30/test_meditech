import type { Metadata } from "next";
import { LoadDrgUpdateScreen } from "@/components/GrouperRoutines";

export const metadata: Metadata = { title: "Load ABS DRG Update File" };

export default function LoadAbsDrgUpdateFilePage() {
  return <LoadDrgUpdateScreen />;
}
