import type { Metadata } from "next";
import { AbsParametersScreen } from "@/components/Parameters";

export const metadata: Metadata = { title: "ABS Parameters" };

interface Props {
  searchParams: Promise<{ mode?: string; tab?: string }>;
}

export default async function AbsParametersPage({ searchParams }: Props) {
  const { mode, tab } = await searchParams;
  return <AbsParametersScreen initialMode={mode === "edit" ? "edit" : "view"} initialTab={tab} />;
}
