import type { Metadata } from "next";
import { CcExclusionScreen } from "@/components/CcExclusion";

export const metadata: Metadata = { title: "View Complication/Comorbidity Exclusion" };

export default function ViewComplicationComorbidityExclusionPage() {
  return <CcExclusionScreen />;
}
