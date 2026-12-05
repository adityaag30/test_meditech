import type { Metadata } from "next";
import { Suspense } from "react";
import { RecordLocatorDesktop } from "@/components/RecordLocator";

export const metadata: Metadata = { title: "Record Locator Desktop" };

export default function RecordLocatorDesktopPage() {
  return (
    <Suspense>
      <RecordLocatorDesktop />
    </Suspense>
  );
}
