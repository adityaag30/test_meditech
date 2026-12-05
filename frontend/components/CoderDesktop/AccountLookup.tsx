"use client";

import { Button } from "@/components/common/Button";
import { LookupDetail, LookupModal, type LookupSort } from "@/components/common/LookupModal";
import {
  coderDesktopKeys,
  formatBirthdate,
  formatShortDate,
  type AccountLookupKey,
  type AccountLookupRow,
} from "@/lib/coderDesktop";

interface AccountRow {
  id: string;
  name: string;
  birthdate: string;
  account: string;
  date: string;
  mrn: string;
  absStatus: string;
  regType: string;
  source: AccountLookupRow;
}

const KEYS: Partial<Record<LookupSort, AccountLookupKey>> = {
  account_num: "account_num",
  med_rec_num: "med_rec_num",
  emr_num: "emr_num",
  name: "name",
  birthdate: "birthdate",
  accessed: "accessed",
};

function money(value: number | null): string {
  return value === null ? "" : value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export interface AccountLookupProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (accountNumber: string) => void;
  /** Text typed before the lookup opened (searched under `initialSort`). */
  initialSearch?: string;
  initialSort?: "name" | "med_rec_num" | "birthdate";
}

/** Account Lookup: patient accounts by name, account number, MRN, birthdate or recent access. */
export function AccountLookup({ open, onClose, onConfirm, initialSearch, initialSort = "name" }: AccountLookupProps) {
  return (
    <LookupModal<AccountRow, AccountLookupRow>
      open={open}
      title="Account Lookup"
      searchLabel="Name"
      onClose={onClose}
      width={1140}
      height={780}
      rowIcon
      defaultSort={initialSort}
      initialSearch={initialSearch}
      sortOptions={[
        "account_num",
        "med_rec_num",
        "emr_num",
        "soc_sec_num",
        "name",
        "soundex",
        "phone",
        "birthdate",
        "email",
        "csid",
        "accessed",
      ]}
      sortLabels={{ phone: "Phone Num" }}
      unavailableSorts={["soc_sec_num", "soundex", "phone", "email", "csid"]}
      buildKey={({ search, sort, cursor }) => {
        const key = KEYS[sort] ?? "name";
        return coderDesktopKeys.accounts({ search: key === "accessed" ? "" : search, key, cursor });
      }}
      transform={(a) => ({
        id: a.account_number,
        name: a.name,
        birthdate: formatBirthdate(a.birthdate),
        account: a.account_number,
        date: formatShortDate(a.reg_date),
        mrn: a.mrn,
        absStatus: a.abs_status,
        regType: a.reg_type,
        source: a,
      })}
      columns={[
        { key: "name", label: "Name", width: "minmax(150px, 190px)" },
        { key: "birthdate", label: "Birthdate", width: "106px" },
        { key: "account", label: "Account Num", width: "138px" },
        { key: "date", label: "Date", width: "86px" },
        { key: "mrn", label: "Med Rec Num", width: "124px" },
        { key: "absStatus", label: "ABS Status", width: "100px" },
        { key: "regType", label: "Reg Type", width: "88px" },
      ]}
      getId={(r) => r.id}
      extraButtons={
        <>
          <Button disabled>Filter</Button>
          <Button disabled>More Detail</Button>
        </>
      }
      detail={(row) => {
        const a = row?.source;
        return (
          <LookupDetail
            label="Account details"
            blocks={[
              [
                { label: "Other Names", value: a?.other_names ?? "" },
                { label: "Age/Birth Sex", value: a ? `${a.age} ${a.birth_sex}` : "" },
                { label: "Patient Class", value: a?.patient_class ?? "" },
                { label: "Financial Class", value: a?.financial_class ?? "" },
                { label: "Registered Date", value: a ? formatShortDate(a.registered_date) : "" },
                { label: "Dis Disposition", value: a?.discharge_disposition ?? "" },
              ],
              [
                { label: "Length of Stay", value: a?.length_of_stay != null ? String(a.length_of_stay) : "" },
                { label: "Current Location", value: a?.current_location ?? "" },
                { label: "Room/Bed", value: a?.room_bed ?? "" },
                { label: "Initial Location", value: a?.initial_location ?? "" },
                { label: "Other Loc", value: a?.other_loc ?? "" },
                { label: "Client", value: a?.client ?? "" },
                { label: "Total $ Amount", value: money(a?.total_amount ?? null) },
              ],
            ]}
          />
        );
      }}
      onConfirm={(rows) => {
        if (rows[0]) onConfirm(rows[0].account);
      }}
    />
  );
}
