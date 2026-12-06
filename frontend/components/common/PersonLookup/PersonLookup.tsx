"use client";

import { Button } from "@/components/common/Button";
import { LookupDetail, LookupModal } from "@/components/common/LookupModal";
import { dictionaryKeys, type StaffUser } from "@/lib/dictionaries/api";

interface PersonRow {
  id: string;
  name: string;
  mnemonic: string;
  isProvider: boolean;
}

export interface PersonLookupProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (person: PersonRow) => void;
  initialSearch?: string;
  /** Check-box rows with Selected Items / Unselect All; OK returns every checked person. */
  multiple?: boolean;
  onConfirmMany?: (people: PersonRow[]) => void;
  initialSelected?: PersonRow[];
  /** The desktop layout: All / Provider keys, Phone key, detail grid, Filter buttons. */
  detailed?: boolean;
  /** Title-bar caption naming the field's role ("Supervisor Lookup"); defaults to "Person Lookup". */
  title?: string;
}

/** Person Lookup: staff members by Name / Mnemonic (Coder, User and Supervisor fields). */
export function PersonLookup({
  open,
  onClose,
  onConfirm,
  initialSearch,
  multiple = false,
  onConfirmMany,
  initialSelected,
  detailed = false,
  title = "Person Lookup",
}: PersonLookupProps) {
  return (
    <LookupModal<PersonRow, StaffUser>
      open={open}
      title={title}
      onClose={onClose}
      defaultSort="name"
      sortOptions={detailed ? ["identifier", "mnemonic", "name", "phone"] : ["identifier", "mnemonic", "name"]}
      unavailableSorts={detailed ? ["phone"] : []}
      filterGroups={
        detailed
          ? [
              {
                id: "who",
                default: "all",
                options: [
                  { value: "all", label: "All" },
                  { value: "provider", label: "Provider" },
                ],
              },
            ]
          : []
      }
      filterGroupsFirst={detailed}
      multiple={multiple}
      initialSelected={initialSelected}
      rowIcon
      width={detailed ? 1120 : undefined}
      initialSearch={initialSearch}
      buildKey={({ search, sort, filters, cursor }) =>
        dictionaryKeys.staff({
          search,
          cursor,
          sort: sort === "mnemonic" || sort === "identifier" ? sort : "name",
          providers: filters.who === "provider" ? "true" : undefined,
        })
      }
      transform={(u: StaffUser) => ({
        id: String(u.id),
        name: u.name,
        mnemonic: u.mnemonic,
        isProvider: u.is_provider,
      })}
      columns={[
        { key: "name", label: "Name", width: "210px" },
        { key: "mnemonic", label: "Mnemonic", width: detailed ? "100px" : "84px" },
      ]}
      getId={(r) => r.id}
      extraButtons={
        detailed ? (
          <>
            <Button disabled>Filter</Button>
            <Button disabled>Remove Filter</Button>
          </>
        ) : undefined
      }
      detail={
        detailed
          ? (row) => (
              <LookupDetail
                label="Person details"
                blocks={[
                  [
                    { label: "Other First Name", value: "" },
                    { label: "Other Last Name", value: "" },
                    { label: "Phone", value: "" },
                    { label: "Is User a Provider", value: row ? (row.isProvider ? "Yes" : "No") : "" },
                  ],
                ]}
              />
            )
          : undefined
      }
      onConfirm={(rows) => {
        if (multiple) onConfirmMany?.(rows);
        else if (rows[0]) onConfirm(rows[0]);
      }}
    />
  );
}

export type { PersonRow };
