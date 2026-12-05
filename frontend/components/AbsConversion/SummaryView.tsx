"use client";

import useSWR from "swr";
import { FieldGrid, FieldText } from "@/components/common/FieldGrid";
import { PickField } from "@/components/common/RoutineFields";
import { fetcher } from "@/lib/fetcher";
import { formatDateOnly } from "@/lib/formatDate";
import { formatStamp } from "./HomeView";
import { conversionKeys, type ConversionRunDetail } from "./types";
import styles from "./AbsConversion.module.css";

const yesNo = (v: boolean | null) => (v === null ? "" : v ? "Yes" : "No");
const count = (v: number | null) => (v === null ? "" : v.toLocaleString("en-US"));

/** Summary: pick a Volume, then its file, load settings and read results. */
export function SummaryView({ volume, onPickVolume }: { volume: number | null; onPickVolume: () => void }) {
  const { data: run } = useSWR<ConversionRunDetail | undefined>(
    volume ? conversionKeys.run(volume) : null,
    fetcher<ConversionRunDetail>,
  );
  return (
    <div className={styles.summary}>
      <div className={`${styles.panel} ${styles.volumePanel}`}>
        <PickField
          label="Volume"
          name="Volume"
          value={volume ? String(volume) : ""}
          active={!run}
          onFocus={() => undefined}
          onPick={onPickVolume}
        />
      </div>
      {run ? (
        <div className={`${styles.panel} ${styles.summaryPanel}`}>
          <FieldGrid
            variant="plain"
            labelWidth="190px"
            rows={[
              { id: "description", label: "Description", value: <FieldText>{run.description}</FieldText> },
              { id: "active", label: "Active", value: <FieldText>{yesNo(run.active)}</FieldText> },
              { id: "status", label: "Status", value: <FieldText>{run.status}</FieldText> },
              { id: "path", label: "File Path", value: <FieldText>{run.file_path}</FieldText> },
              { id: "name", label: "File Name", value: <FieldText>{run.file_name}</FieldText> },
              {
                id: "created",
                label: "File Creation Date",
                value: <FieldText>{run.file_creation_date ? formatDateOnly(run.file_creation_date) : ""}</FieldText>,
              },
              { id: "in-file", label: "Accounts In File", value: <FieldText>{count(run.accounts_in_file)}</FieldText> },
              { id: "start", label: "Start Time", value: <FieldText>{formatStamp(run.start_time)}</FieldText> },
              { id: "end", label: "End Time", value: <FieldText>{formatStamp(run.end_time)}</FieldText> },
              { id: "accounts", label: "Accounts Read", value: <FieldText>{count(run.accounts_read)}</FieldText> },
              { id: "records", label: "Records Read", value: <FieldText>{count(run.records_read)}</FieldText> },
              { id: "errors", label: "Errors", value: <FieldText>{count(run.error_count)}</FieldText> },
              { id: "discrepancies", label: "Discrepancies", value: <FieldText>{count(run.discrepancy_count)}</FieldText> },
              { id: "comment", label: "Comment", value: <FieldText>{run.comment}</FieldText> },
            ]}
          />
        </div>
      ) : null}
    </div>
  );
}
