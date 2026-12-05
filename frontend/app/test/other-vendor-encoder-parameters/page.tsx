import type { Metadata } from "next";
import { EncoderScreen } from "@/components/Parameters";

export const metadata: Metadata = { title: "Other Vendor Encoder Parameters" };

interface Props {
  searchParams: Promise<{ mode?: string }>;
}

export default async function OtherVendorEncoderParametersPage({ searchParams }: Props) {
  const { mode } = await searchParams;
  return <EncoderScreen initialMode={mode === "edit" ? "edit" : "view"} />;
}
