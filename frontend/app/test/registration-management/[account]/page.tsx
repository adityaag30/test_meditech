import type { Metadata } from "next";
import { AccountView } from "@/components/RegistrationManagement";

export const metadata: Metadata = { title: "Registration Management" };

export default async function RegistrationAccountPage({ params }: { params: Promise<{ account: string }> }) {
  const { account } = await params;
  return <AccountView accountNumber={decodeURIComponent(account)} />;
}
