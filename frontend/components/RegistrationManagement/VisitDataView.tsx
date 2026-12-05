"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { formatDateTime } from "@/lib/formatDate";
import { registrationKeys, type RegistrationVisitOut } from "@/lib/registration";
import styles from "./RegistrationManagement.module.css";

function Pairs({ caption, rows }: { caption: string; rows: Array<[string, string]> }) {
  return (
    <table className={styles.pairs}>
      <caption className={styles.caption}>{caption}</caption>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            <td>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Account Lookup "More Detail": Visit Data, Guarantor, Insurance and Registration Type History. */
export function VisitDataView({ accountNumber }: { accountNumber: string }) {
  const { data, error } = useSWR<RegistrationVisitOut | undefined>(
    registrationKeys.visit(accountNumber),
    fetcher<RegistrationVisitOut>,
  );

  if (!data) {
    return (
      <p className={styles.status} role="status">
        {error ? "The visit data could not be loaded." : ""}
      </p>
    );
  }
  const g = data.guarantor;
  return (
    <section className={styles.visit} aria-label={`Visit data of account ${accountNumber}`}>
      <div className={styles.visitTop}>
        <Pairs
          caption="Visit Data"
          rows={[
            ["Admit Provider", data.admit_provider],
            ["Attending Provider", data.attending_provider],
            ["Emergency Provider", data.emergency_provider],
            ["Service", data.service],
            ["Admission Priority", data.admission_priority],
            ["Admission Source", data.admission_source],
            ["Critical Access Account", data.critical_access_account],
          ]}
        />
        <Pairs
          caption="Guarantor"
          rows={[
            ["Guarantor Number", g.number],
            ["Name", g.name],
            ["Address", g.address],
            ["CityStateZip", g.city_state_zip],
            ["Home Phone", g.home_phone],
            ["Email", g.email],
            ["Pat Rel to Guar", g.relationship],
          ]}
        />
      </div>
      <table className={`${styles.pairs} ${styles.reason}`} aria-label="Visit reason">
        <tbody>
          <tr>
            <th scope="row">Reason for Visit</th>
            <td>{data.reason_for_visit}</td>
          </tr>
          <tr>
            <th scope="row">Visit Comment</th>
            <td>{data.visit_comment}</td>
          </tr>
        </tbody>
      </table>
      <table className={`${styles.grid} ${styles.insurance}`}>
        <thead>
          <tr>
            <th scope="col">Insurance</th>
            <th scope="col">Subscriber</th>
            <th scope="col">Policy Number</th>
          </tr>
        </thead>
        <tbody>
          {data.insurances.map((i) => (
            <tr key={i.seq}>
              <td className={styles.indent}>{i.insurance}</td>
              <td>{i.subscriber}</td>
              <td>{i.policy_number}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <table className={`${styles.grid} ${styles.history}`}>
        <caption className={styles.caption}>Registration Type History</caption>
        <thead>
          <tr>
            <th scope="col">Reg Type</th>
            <th scope="col">Reg Date/Time</th>
            <th scope="col">Dis Date/Time</th>
            <th scope="col">Location</th>
            <th scope="col">Attending Provider</th>
          </tr>
        </thead>
        <tbody>
          {data.reg_type_history.map((h) => (
            <tr key={h.reg_at}>
              <td>{h.reg_type}</td>
              <td>{formatDateTime(h.reg_at)}</td>
              <td>{h.dis_at ? formatDateTime(h.dis_at) : ""}</td>
              <td>{h.location}</td>
              <td>{h.attending_provider}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
