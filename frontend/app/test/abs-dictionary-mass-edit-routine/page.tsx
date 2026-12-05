import type { Metadata } from "next";
import { MassEditScreen } from "@/components/MassEdit";

export const metadata: Metadata = { title: "ABS Dictionary Mass Edit Routine" };

export default function AbsDictionaryMassEditRoutinePage() {
  return <MassEditScreen />;
}
