import type { Metadata } from "next";
import { Suspense } from "react";
import { SubmissionDesktop } from "@/components/SubmissionDesktop";

export const metadata: Metadata = { title: "Submission Management Desktop" };

export default function SubmissionManagementDesktopPage() {
  return (
    <Suspense fallback={null}>
      <SubmissionDesktop />
    </Suspense>
  );
}
