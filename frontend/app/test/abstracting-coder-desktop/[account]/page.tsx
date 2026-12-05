import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountWorkspace } from "@/components/CoderDesktop";

export const metadata: Metadata = { title: "Abstracting Coder Desktop" };

export default async function CoderDesktopAccountPage({ params }: { params: Promise<{ account: string }> }) {
  const { account } = await params;
  return (
    <Suspense fallback={null}>
      <AccountWorkspace accountNumber={decodeURIComponent(account)} />
    </Suspense>
  );
}
