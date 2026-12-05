import type { Metadata } from "next";
import { ConversionInitialize } from "@/components/AbsConversion";

export const metadata: Metadata = { title: "ABS Conversion Initialize" };

export default function AbsConversionInitializePage() {
  return <ConversionInitialize />;
}
