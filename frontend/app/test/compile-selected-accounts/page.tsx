import type { Metadata } from "next";
import { Suspense } from "react";
import { CompileSelectedAccounts } from "@/components/CompileSelectedAccounts";

export const metadata: Metadata = { title: "Compile Selected Accounts" };

export default function CompileSelectedAccountsPage() {
  return (
    <Suspense fallback={null}>
      <CompileSelectedAccounts />
    </Suspense>
  );
}
