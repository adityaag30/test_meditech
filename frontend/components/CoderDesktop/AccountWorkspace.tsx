"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import type { BottomBarProps } from "@/components/BottomBar";
import { Button, ButtonLink } from "@/components/common/Button";
import { registrationAccountHref } from "@/components/RegistrationManagement/RegistrationScreen";
import { FetchError, fetcher, mutationFetcher } from "@/lib/fetcher";
import { coderDesktopKeys, type AccountAccessed, type AccountDetail } from "@/lib/coderDesktop";
import { accountHref, CoderDesktopScreen } from "./CoderDesktopScreen";
import { DEFAULT_VIEW, isCoderView, type CoderView } from "./functionMenu";
import { ABSTRACT_VIEWS } from "./abstract";
import { RecordInquiryView } from "./GridViews";
import { HistoryView } from "./HistoryView";
import { RegInfoView } from "./RegInfoView";
import styles from "./CoderDesktop.module.css";

export interface ViewDef {
  render: (account: AccountDetail) => ReactNode;
  footer: (account: AccountDetail) => BottomBarProps;
  /** State shared by the view and its footer buttons (an abstract screen's unsaved edits). */
  wrap?: (account: AccountDetail, screen: ReactNode) => ReactNode;
}

const back = (a: AccountDetail) => <ButtonLink href={accountHref(a.account_number, DEFAULT_VIEW)}>Back</ButtonLink>;

/** Sub-screens of a loaded account, keyed by the function-menu view id. */
const VIEWS: Record<CoderView, ViewDef> = {
  ...ABSTRACT_VIEWS,
  history: {
    render: (a) => <HistoryView key={a.account_number} account={a} />,
    footer: (a) => ({
      center: <Button disabled>Print</Button>,
      end: (
        <>
          {back(a)}
          <Button disabled>Compile</Button>
        </>
      ),
    }),
  },
  "record-inquiry": {
    render: (a) => <RecordInquiryView mrn={a.mrn} />,
    footer: (a) => ({
      center: (
        <>
          <Button disabled>Rec Sign Out</Button>
          <Button disabled>Rec Return</Button>
          <Button disabled>Rec Request</Button>
        </>
      ),
      end: back(a),
    }),
  },
  "reg-info": {
    render: (a) => <RegInfoView key={a.account_number} account={a} />,
    // Registration data is edited in Registration Management, opened on this account.
    footer: (a) => ({ center: <ButtonLink href={registrationAccountHref(a.account_number)}>Edit</ButtonLink>, end: back(a) }),
  },
};

const isAccountListKey = (key: unknown) => typeof key === "string" && key.startsWith("/api/accounts?");

/** The coder desktop with one account loaded: patient banner + the sub-screen picked in the menu. */
export function AccountWorkspace({ accountNumber }: { accountNumber: string }) {
  const params = useSearchParams();
  const requested = params.get("view");
  const view: CoderView = isCoderView(requested) ? requested : DEFAULT_VIEW;
  const key = coderDesktopKeys.account(accountNumber);
  const { data: account, error } = useSWR<AccountDetail | undefined>(key, fetcher<AccountDetail>);
  const { mutate } = useSWRConfig();
  const { trigger } = useSWRMutation(coderDesktopKeys.accessed(accountNumber), mutationFetcher<AccountAccessed>);

  useEffect(() => {
    trigger({})
      .then(() => mutate(isAccountListKey))
      .catch(() => undefined);
  }, [trigger, mutate]);

  const def = VIEWS[view];
  const missing = error instanceof FetchError && error.status === 404;

  const screen = (
    <CoderDesktopScreen account={account} view={view} footer={account ? def.footer(account) : undefined}>
      {account ? def.render(account) : null}
      <p className={styles.status} role="status">
        {missing ? `Account ${accountNumber} was not found.` : error ? "The account could not be loaded." : ""}
      </p>
    </CoderDesktopScreen>
  );
  return account && def.wrap ? def.wrap(account, screen) : screen;
}
