"use client";

import { useId, useRef, useState, type CSSProperties } from "react";
import { AccountLookup } from "@/components/CoderDesktop/AccountLookup";
import { LookupField } from "@/components/common/LookupField";
import { LookupModal } from "@/components/common/LookupModal";
import {
  coderDesktopKeys,
  formatShortDate,
  type AccountDetail,
  type AccountLookupRow,
} from "@/lib/coderDesktop";
import { fetcher, FetchError } from "@/lib/fetcher";
import { QuestionDialog, type PatientQuestion } from "./QuestionDialog";
import styles from "./ReportPrompt.module.css";

export interface PatientValue {
  med_rec_num: string;
  name: string;
  account_num: string;
}

export interface PatientFieldsProps {
  value: PatientValue;
  onChange: (value: PatientValue) => void;
  onError: (message: string) => void;
  labelWidth: number;
  valueWidth: number;
}

interface AccountRow {
  id: string;
  account: string;
  date: string;
  regType: string;
  status: string;
}

const MRN_PATTERN = /^[A-Z]\d{6,}$/;

async function accountDetail(number: string): Promise<AccountDetail | null> {
  try {
    return (await fetcher<AccountDetail>(coderDesktopKeys.account(number))) ?? null;
  } catch (err) {
    if (err instanceof FetchError && (err.status === 404 || err.status === 422)) return null;
    throw err;
  }
}

/** Med Rec Num / Name / Account Num prompt of the account-based reports. */
export function PatientFields({ value, onChange, onError, labelWidth, valueWidth }: PatientFieldsProps) {
  const id = useId();
  const [mrnText, setMrnText] = useState(value.med_rec_num);
  const [accountText, setAccountText] = useState(value.account_num);
  const [question, setQuestion] = useState<string | null>(null);
  const [patientLookup, setPatientLookup] = useState<PatientQuestion | null>(null);
  const [accountLookup, setAccountLookup] = useState(false);
  const accountRef = useRef<HTMLInputElement>(null);

  const setPatient = (mrn: string, name: string) => {
    setMrnText(mrn);
    setAccountText("");
    onChange({ med_rec_num: mrn, name, account_num: "" });
  };

  /** Resolves the typed med rec #; true when a patient is set (focus then moves on to Account Num). */
  const commitMrn = async (): Promise<boolean> => {
    const text = mrnText.trim().toUpperCase();
    if (text === value.med_rec_num) return Boolean(text);
    if (!text) {
      setPatient("", "");
      return false;
    }
    const page = await fetcher<{ items: AccountLookupRow[] }>(
      coderDesktopKeys.accounts({ search: text, key: "med_rec_num", cursor: null }),
    );
    const match = page?.items.find((a) => a.mrn === text);
    if (match) {
      setPatient(match.mrn, match.name);
      return true;
    }
    if (MRN_PATTERN.test(text)) {
      onError("Not a valid med rec #");
      setMrnText(value.med_rec_num);
    } else setQuestion(mrnText.trim());
    return false;
  };

  const pickAccount = async (number: string, keepAccount: boolean) => {
    const detail = await accountDetail(number);
    if (!detail || (keepAccount && value.med_rec_num && detail.mrn !== value.med_rec_num)) {
      onError("Not a valid account #");
      setAccountText(value.account_num);
      return;
    }
    const name = `${detail.last_name},${detail.first_name}`;
    setMrnText(detail.mrn);
    setAccountText(keepAccount ? detail.account_number : "");
    onChange({ med_rec_num: detail.mrn, name, account_num: keepAccount ? detail.account_number : "" });
  };

  const commitAccount = async () => {
    const text = accountText.trim().toUpperCase();
    if (text === value.account_num) return;
    if (!text) {
      onChange({ ...value, account_num: "" });
      return;
    }
    await pickAccount(text, true);
  };

  const style = { "--label-w": `${labelWidth}px`, "--value-w": `${valueWidth}px` } as CSSProperties;

  return (
    <div className={styles.group} style={style}>
      <label htmlFor={`${id}-mrn`} className={styles.label}>
        Med Rec Num
      </label>
      <LookupField
        id={`${id}-mrn`}
        className={styles.field}
        value={mrnText}
        maxLength={40}
        lookupLabel="Look up patient"
        onLookup={() => setPatientLookup({ search: "", sort: "name" })}
        onChange={(e) => setMrnText(e.target.value)}
        onBlur={() => void commitMrn()}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            void commitMrn().then((ok) => {
              if (ok) accountRef.current?.focus();
            });
          }
        }}
      />
      <label htmlFor={`${id}-name`} className={styles.label}>
        Name
      </label>
      <input id={`${id}-name`} className={styles.text} value={value.name} readOnly tabIndex={-1} />
      <label htmlFor={`${id}-acct`} className={styles.label}>
        Account Num
      </label>
      <LookupField
        ref={accountRef}
        id={`${id}-acct`}
        className={styles.field}
        value={accountText}
        maxLength={20}
        aria-required="true"
        lookupLabel="Look up account number"
        onLookup={() => setAccountLookup(true)}
        onChange={(e) => setAccountText(e.target.value)}
        onBlur={() => void commitAccount()}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            void commitAccount();
          }
        }}
      />

      <QuestionDialog
        open={question !== null}
        onClose={() => setQuestion(null)}
        onConfirm={(answer) => {
          const name = question ?? "";
          setQuestion(null);
          setPatientLookup(answer.birthdate ? { search: answer.birthdate, sort: "birthdate" } : { search: name, sort: "name" });
        }}
      />
      {patientLookup ? (
        <AccountLookup
          open
          initialSearch={patientLookup.search}
          initialSort={patientLookup.sort}
          onClose={() => setPatientLookup(null)}
          onConfirm={(number) => {
            setPatientLookup(null);
            void pickAccount(number, false).then(() => accountRef.current?.focus());
          }}
        />
      ) : null}
      <LookupModal<AccountRow, AccountLookupRow>
        open={accountLookup}
        title="Account number lookup"
        onClose={() => setAccountLookup(false)}
        width={940}
        hidePanel
        buildKey={({ cursor }) =>
          value.med_rec_num
            ? coderDesktopKeys.accounts({ search: value.med_rec_num, key: "med_rec_num", cursor })
            : null
        }
        transform={(a) => ({
          id: a.account_number,
          account: a.account_number,
          date: formatShortDate(a.reg_date),
          regType: a.reg_type,
          status: a.abs_status,
        })}
        columns={[
          { key: "account", label: "Account Num", width: "180px" },
          { key: "date", label: "Date", width: "110px" },
          { key: "regType", label: "Reg Type", width: "110px" },
          { key: "status", label: "ABS Status", width: "minmax(0, 1fr)" },
        ]}
        getId={(r) => r.id}
        onConfirm={(rows) => {
          setAccountLookup(false);
          if (rows[0]) void pickAccount(rows[0].account, true);
        }}
      />
    </div>
  );
}
