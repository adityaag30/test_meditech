import type { Metadata } from "next";
import { ParametersHistoryScreen } from "@/components/Parameters";

export const metadata: Metadata = { title: "ABS Parameters History" };

interface Props {
  searchParams: Promise<{ mode?: string; from?: string }>;
}

const SCREENS: Record<string, [string, string]> = {
  toolbox: ["ABS Toolbox Parameters", "/test/abs-toolbox-parameters"],
  encoder: ["Other Vendor Encoder Parameters", "/test/other-vendor-encoder-parameters"],
};

export default async function AbsParametersHistoryPage({ searchParams }: Props) {
  const { mode, from } = await searchParams;
  const [name, backHref] = SCREENS[from ?? ""] ?? ["ABS Parameters", "/test/abs-parameters"];
  return <ParametersHistoryScreen name={name} backHref={backHref} mode={mode === "edit" ? "edit" : "view"} />;
}
