"use client";

import { useSearchParams } from "next/navigation";
import { HomeWorklists } from "@/components/CoderDesktop";
import { registrationKeys } from "@/lib/registration";
import { RegisterView } from "./RegisterView";
import { RegistrationScreen } from "./RegistrationScreen";
import { SingleModeView } from "./SingleModeView";

/** Registration Management desktop without an account: Single Mode (default), Home or Register. */
export function RegistrationManagementPage() {
  const requested = useSearchParams().get("view");
  const view = requested === "home" || requested === "register" ? requested : "single";
  return (
    <RegistrationScreen view={view}>
      {view === "home" ? (
        <HomeWorklists treeKey={registrationKeys.worklistTree()} accessedLabel="Last Accessed" selectFirstList />
      ) : view === "register" ? (
        <RegisterView />
      ) : (
        <SingleModeView />
      )}
    </RegistrationScreen>
  );
}
