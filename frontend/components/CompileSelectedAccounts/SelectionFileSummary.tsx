"use client";

import { GridScrollFrame } from "@/components/CoderDesktop";
import { formatDateTime } from "@/lib/formatDate";
import { CriteriaGrid } from "./CriteriaGrid";
import type { SelectionFileDetail } from "./types";
import styles from "./CompileSelectedAccounts.module.css";

const count = (n: number | null | undefined) => (n === null || n === undefined ? "" : n.toLocaleString("en-US"));
const stamp = (iso: string | null | undefined) => (iso ? formatDateTime(iso) : "");

/** Compile header (title, status, user, device, times, counts); blank when no file is loaded. */
export function CompileHeader({ file }: { file: SelectionFileDetail | undefined }) {
  return (
    <div className={styles.summary}>
      <table className={styles.kv} aria-label="Compile counts">
        <tbody>
          <tr>
            <th scope="row">Title</th>
            <td>{file?.title ?? ""}</td>
          </tr>
          <tr>
            <th scope="row">Compile Status</th>
            <td>{file?.compile_status ?? ""}</td>
          </tr>
          <tr>
            <th scope="row">Total Count</th>
            <td>{count(file?.total_count)}</td>
          </tr>
          <tr>
            <th scope="row">Accessible Count</th>
            <td>{count(file?.accessible_count)}</td>
          </tr>
        </tbody>
      </table>
      <table className={styles.kv} aria-label="Compiled by">
        <tbody>
          <tr>
            <th scope="row">User</th>
            <td>{file?.user ?? ""}</td>
          </tr>
          <tr>
            <th scope="row">Device</th>
            <td>{file?.device ?? ""}</td>
          </tr>
        </tbody>
      </table>
      <table className={styles.kv} aria-label="Compile times">
        <tbody>
          <tr>
            <th scope="row">Compile Started</th>
            <td>{stamp(file?.compile_started_at)}</td>
          </tr>
          <tr>
            <th scope="row">Compile Completed</th>
            <td>{stamp(file?.compile_completed_at)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** Loaded selection file: facilities with counts, compile type, sort fields, limits, data fields. */
export function SelectionFileSummary({ file }: { file: SelectionFileDetail }) {
  return (
    <div className={styles.stack}>
      <div className={`${styles.facilityRow} ${styles.loadedFacilities}`}>
        <GridScrollFrame maxHeight="110px">
          <table className={styles.grid} aria-label="Facilities">
            <colgroup>
              <col />
              <col style={{ width: "62px" }} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">Facility</th>
                <th scope="col" className={styles.left}>
                  Count
                </th>
              </tr>
            </thead>
            <tbody>
              {file.facilities.map((f) => (
                <tr key={f.mnemonic}>
                  <td>{f.name}</td>
                  <td>{count(f.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GridScrollFrame>
        <table className={styles.grid} aria-label="Compile Type">
          <thead>
            <tr>
              <th scope="col" className={styles.left}>
                Compile Type
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{file.compile_type}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <GridScrollFrame className={styles.loadedSort}>
        <CriteriaGrid section="sort" rows={file.sort_fields} minRows={4} />
      </GridScrollFrame>
      <table className={`${styles.grid} ${styles.loadedLimits}`} aria-label="Limits">
        <colgroup>
          <col style={{ width: "36%" }} />
          <col />
        </colgroup>
        <tbody>
          <tr>
            <th scope="row" className={styles.left}>
              Limit Type
            </th>
            <td>{file.limit_type}</td>
          </tr>
          <tr>
            <th scope="row" className={styles.left}>
              Limit Within
            </th>
            <td>{file.limit_within}</td>
          </tr>
          <tr>
            <th scope="row" className={styles.left}>
              Limit to X Accounts
            </th>
            <td>{count(file.limit_count)}</td>
          </tr>
        </tbody>
      </table>
      <GridScrollFrame className={styles.loadedData}>
        <CriteriaGrid section="data" rows={file.data_fields} minRows={5} current={file.data_fields.length ? 0 : null} />
      </GridScrollFrame>
    </div>
  );
}
