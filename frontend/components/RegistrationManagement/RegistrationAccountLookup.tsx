"use client";

import { useState } from "react";
import { Button } from "@/components/common/Button";
import { LookupDetail, LookupModal, type LookupSort } from "@/components/common/LookupModal";
import { formatBirthdate, formatShortDate } from "@/lib/coderDesktop";
import { registrationKeys, type RegistrationLookupKey, type RegistrationLookupRow } from "@/lib/registration";
import { VisitDataView } from "./VisitDataView";

interface AccountRow {
  id: string;
  name: string;
  birthdate: string;
  account: string;
  type: string;
  date: string;
  location: string;
  mrn: string;
  source: RegistrationLookupRow;
}

const KEYS: Partial<Record<LookupSort, RegistrationLookupKey>> = {
  account_num: "account_num",
  med_rec_num: "med_rec_num",
  emr_num: "emr_num",
  name: "name",
  phone: "phone",
  policy_num: "policy_num",
  birthdate: "birthdate",
  email: "email",
  accessed: "accessed",
};

const MODE_LABELS: Partial<Record<LookupSort, string>> = {
  account_num: "Account Num",
  med_rec_num: "Med Rec Num",
  emr_num: "EMR Num",
  name: "Name",
  phone: "Phone Num",
  policy_num: "Policy Num",
  birthdate: "Birthdate",
  email: "Email",
  accessed: "Accessed",
};

export interface RegistrationAccountLookupProps {
  onClose: () => void;
  onSelect: (accountNumber: string) => void;
  /** Text typed in the Account Identifier field, searched as an account number. */
  initialSearch?: string;
}

/** Registration Management Account Lookup: twelve search modes, account detail block, visit data view. */
export function RegistrationAccountLookup({ onClose, onSelect, initialSearch = "" }: RegistrationAccountLookupProps) {
  const [visitOf, setVisitOf] = useState<string | null>(null);

  return (
    <LookupModal<AccountRow, RegistrationLookupRow>
      open
      title="Account Lookup"
      onClose={onClose}
      width={1140}
      height={800}
      rowIcon
      hideOk
      hideCancel
      initialSearch={initialSearch}
      defaultSort="account_num"
      searchLabel={(sort) => MODE_LABELS[sort] ?? "Account Num"}
      sortOptions={[
        "account_num",
        "med_rec_num",
        "emr_num",
        "soc_sec_num",
        "name",
        "soundex",
        "phone",
        "policy_num",
        "birthdate",
        "email",
        "csid",
        "accessed",
      ]}
      sortLabels={{ phone: "Phone Num" }}
      unavailableSorts={["soc_sec_num", "soundex", "csid"]}
      buildKey={({ search, sort, cursor }) => {
        const key = KEYS[sort] ?? "account_num";
        if (key !== "accessed" && !search) return null;
        return registrationKeys.accounts({ search: key === "accessed" ? "" : search, key, cursor });
      }}
      transform={(a) => ({
        id: a.account_number,
        name: a.name,
        birthdate: formatBirthdate(a.birthdate),
        account: a.account_number,
        type: a.reg_type,
        date: formatShortDate(a.reg_date),
        location: a.location,
        mrn: a.mrn,
        source: a,
      })}
      columns={[
        { key: "name", label: "Name", width: "minmax(150px, 220px)" },
        { key: "birthdate", label: "Birthdate", width: "112px" },
        { key: "account", label: "Account Num", width: "142px" },
        { key: "type", label: "Type", width: "76px" },
        { key: "date", label: "Date", width: "90px" },
        { key: "location", label: "Current Location", width: "150px" },
        { key: "mrn", label: "Med Rec Num", width: "120px" },
      ]}
      getId={(r) => r.id}
      extraButtons={(row) => (
        <>
          <Button disabled>Filter</Button>
          <Button disabled={!row} onClick={() => row && setVisitOf(row.account)}>
            More Detail
          </Button>
        </>
      )}
      detail={(row) => {
        const a = row?.source;
        if (!a) return null;
        return (
          <LookupDetail
            label="Account details"
            blocks={[
              [
                { label: "Other Names", value: a.other_names },
                { label: "Reg Type", value: a.reg_type_name },
                { label: "Age/Birth Sex", value: `${a.age} ${a.birth_sex}` },
                { label: "Address", value: a.address },
                { label: "CityStateZip", value: a.city_state_zip },
                { label: "Phone", value: a.phone },
                { label: "Conf Comm Addr", value: a.conf_comm_addr },
                { label: "Restrictions", value: a.restrictions },
              ],
              [
                { label: "Current Location", value: a.current_location },
                { label: "Room/Bed", value: a.room_bed },
                { label: "Initial Location", value: a.initial_location },
                { label: "Temp Loc", value: a.temp_loc },
                { label: "Other Loc", value: a.other_loc },
                { label: "VIP", value: a.vip },
                { label: "Confidential", value: a.confidential },
                { label: "Client", value: a.client },
                { label: "Acct Status", value: a.acct_status },
              ],
            ]}
          />
        );
      }}
      subview={
        visitOf
          ? {
              body: <VisitDataView accountNumber={visitOf} />,
              // The product closes the lookup here and returns to the Account Identifier prompt.
              footerCenter: <Button onClick={onClose}>Select Account</Button>,
              footerEnd: <Button onClick={() => setVisitOf(null)}>Back</Button>,
            }
          : undefined
      }
      onConfirm={(rows) => {
        if (rows[0]) onSelect(rows[0].account);
      }}
    />
  );
}
