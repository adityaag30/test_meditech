import type { Metadata } from "next";
import { Suspense } from "react";
import { RegistrationManagementPage } from "@/components/RegistrationManagement";

export const metadata: Metadata = { title: "Registration Management" };

export default function RegistrationManagementRoute() {
  return (
    <Suspense fallback={null}>
      <RegistrationManagementPage />
    </Suspense>
  );
}
