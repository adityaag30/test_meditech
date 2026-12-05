"use client";

import { useEffect } from "react";
import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import { ButtonLink } from "@/components/common/Button";
import { coderDesktopKeys, formatBirthdate, type AccountAccessed, type AccountDetail } from "@/lib/coderDesktop";
import { FetchError, fetcher, mutationFetcher } from "@/lib/fetcher";
import { formatDateTime } from "@/lib/formatDate";
import { registrationKeys, type RegistrationVisitOut } from "@/lib/registration";
import { FpocQuestionnaire } from "./FpocQuestionnaire";
import { REGISTRATION_HOME, RegistrationScreen } from "./RegistrationScreen";
import styles from "./RegistrationManagement.module.css";

const SECTION_ROWS = [
  ["FPOC", "Patient", "Address", "Demo/Emplr", "Contacts", "Guarantor", "Insurances"],
  ["Coll Notes", "Claim Codes", "Provider", "Visit", "Pharmacy", "Financials"],
];

const isLookupKey = (key: unknown) =>
  typeof key === "string" && (key.startsWith("/api/accounts?") || key.startsWith("/api/registration/accounts?"));

function Banner({ account: a, visit }: { account: AccountDetail; visit: RegistrationVisitOut | undefined }) {
  return (
    <section className={styles.banner} aria-label="Patient">
      <div className={styles.bannerCol}>
        <h2 className={styles.bannerName}>
          {a.last_name},{a.first_name}
        </h2>
        <p>
          <span className={styles.bannerInfo} aria-hidden="true">
            i
          </span>
          {a.age} {a.birth_sex} {formatBirthdate(a.birthdate)}
        </p>
        <p>
          {a.status} {a.reg_type} {a.location}
        </p>
      </div>
      <div className={styles.bannerCol}>
        <p>
          {formatDateTime(a.admit_at)} - {a.discharge_at ? formatDateTime(a.discharge_at) : ""}
        </p>
        <p>Special Indicators: {visit?.special_indicators ?? ""}</p>
      </div>
      <div className={styles.bannerCol}>
        <p className={styles.bannerAccount}>{a.account_number}</p>
      </div>
      <div className={`${styles.bannerCol} ${styles.bannerIds}`}>
        <p aria-hidden="true">&nbsp;</p>
        <p>{a.mrn}</p>
        <p>{a.emr_num}</p>
      </div>
    </section>
  );
}

/** An account opened from Single Mode: patient banner, section tabs and the FPOC questionnaire. */
export function AccountView({ accountNumber }: { accountNumber: string }) {
  const { data: account, error } = useSWR<AccountDetail | undefined>(
    coderDesktopKeys.account(accountNumber),
    fetcher<AccountDetail>,
  );
  const { data: visit } = useSWR<RegistrationVisitOut | undefined>(
    registrationKeys.visit(accountNumber),
    fetcher<RegistrationVisitOut>,
  );
  const { mutate } = useSWRConfig();
  const { trigger } = useSWRMutation(coderDesktopKeys.accessed(accountNumber), mutationFetcher<AccountAccessed>);

  useEffect(() => {
    trigger({})
      .then(() => mutate(isLookupKey))
      .catch(() => undefined);
  }, [trigger, mutate]);

  const missing = error instanceof FetchError && error.status === 404;

  return (
    <RegistrationScreen
      view="account"
      banner={account ? <Banner account={account} visit={visit} /> : undefined}
      footer={{ end: <ButtonLink href={REGISTRATION_HOME}>Cancel</ButtonLink> }}
    >
      {account ? (
        <div className={styles.account}>
          <nav className={styles.sections} aria-label="Account sections">
            {SECTION_ROWS.map((row) => (
              <div key={row[0]} className={styles.sectionRow}>
                {row.map((label) => (
                  <button
                    key={label}
                    type="button"
                    className={styles.sectionTab}
                    aria-current={label === "FPOC" ? "page" : undefined}
                    disabled={label !== "FPOC"}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ))}
          </nav>
          {visit ? <FpocQuestionnaire fpoc={visit.fpoc} /> : null}
        </div>
      ) : null}
      <p className={styles.status} role="status">
        {missing ? `Account ${accountNumber} was not found.` : error ? "The account could not be loaded." : ""}
      </p>
    </RegistrationScreen>
  );
}
