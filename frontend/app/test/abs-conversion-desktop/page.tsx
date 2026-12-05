import type { Metadata } from "next";
import { ConversionDesktop } from "@/components/AbsConversion";

export const metadata: Metadata = { title: "ABS Conversion Desktop" };

export default function AbsConversionDesktopPage() {
  return <ConversionDesktop />;
}
