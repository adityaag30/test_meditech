import type { Metadata } from "next";
import { GrouperLoadStatusScreen } from "@/components/GrouperRoutines";

export const metadata: Metadata = { title: "Grouper Load Status" };

export default function GrouperLoadStatusPage() {
  return <GrouperLoadStatusScreen />;
}
