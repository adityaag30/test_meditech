import type { Metadata } from "next";
import { ToolboxScreen } from "@/components/Parameters";

export const metadata: Metadata = { title: "ABS Toolbox Parameters" };

interface Props {
  searchParams: Promise<{ tab?: string; sub?: string }>;
}

export default async function AbsToolboxParametersPage({ searchParams }: Props) {
  const { tab, sub } = await searchParams;
  return <ToolboxScreen initialTab={tab} initialSub={sub === "hdm" ? "3M HDM/ProFee" : "Main"} />;
}
