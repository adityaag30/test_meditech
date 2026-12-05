import { formatDateTime } from "@/lib/formatDate";
import { formatBirthdate, type AccountDetail } from "@/lib/coderDesktop";
import styles from "./CoderDesktop.module.css";

/** Green patient banner of the loaded account (inside the context strip). */
export function PatientBanner({ account: a }: { account: AccountDetail }) {
  const span = `${formatDateTime(a.admit_at)} - ${a.discharge_at ? formatDateTime(a.discharge_at) : ""}`;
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
        <p className={styles.bannerMuted}>Age at Reg: {a.age_at_reg}</p>
      </div>
      <div className={styles.bannerCol}>
        <p>{span}</p>
        <p>Length of Stay: {a.length_of_stay ?? ""}</p>
        <p>Primary Ins: {a.primary_insurance}</p>
      </div>
      <div className={styles.bannerCol}>
        <p>{a.account_number}</p>
        <p aria-hidden="true">&nbsp;</p>
        <p>{a.patient_class_name}</p>
        <p>{a.abs_status}</p>
      </div>
      <div className={`${styles.bannerCol} ${styles.bannerIds}`}>
        <p>{a.mrn}</p>
        <p>{a.emr_num}</p>
      </div>
    </section>
  );
}
