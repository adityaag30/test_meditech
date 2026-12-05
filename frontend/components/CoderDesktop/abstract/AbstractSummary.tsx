"use client";

import useSWR from "swr";
import { ButtonLink, Button } from "@/components/common/Button";
import type { AccountDetail } from "@/lib/coderDesktop";
import { fetcher } from "@/lib/fetcher";
import { formatDateOnly } from "@/lib/formatDate";
import { accountHref } from "../CoderDesktopScreen";
import { col, TitledGrid } from "../GridViews";
import { abstractKeys, type AbstractOut } from "./types";
import styles from "./Abstract.module.css";

/** Summary: the account's reason-for-visit diagnoses, diagnoses, HCPCS/CPTs and APCs, with Edit buttons. */
export function AbstractSummary({ account }: { account: AccountDetail }) {
  const { data } = useSWR<AbstractOut | undefined>(abstractKeys.abstract(account.account_number), fetcher<AbstractOut>);
  const edit = (view: "edit-diagnoses" | "edit-hcpcs", label: string) => (
    <ButtonLink href={accountHref(account.account_number, view)} variant="tool" className={styles.titleButton}>
      <span className={styles.srOnly}>{label} </span>Edit
    </ButtonLink>
  );
  const rfv = (data?.reason_for_visit_dx ?? []).map((r) => [
    r.effective_date ? formatDateOnly(r.effective_date) : "",
    r.code,
    r.name,
    r.alt ? "Yes" : "No",
    r.source,
    r.admit ? "Y" : "",
    r.visit ? "Y" : "",
  ]);
  const dx = (data?.diagnoses ?? []).map((d) => [formatDateOnly(d.effective_date), d.code, d.name]);
  const hcpcs = (data?.hcpcs ?? []).map((h) => [
    formatDateOnly(h.service_date),
    h.code,
    h.name,
    h.subcategory?.mnemonic ?? "",
    String(h.quantity),
  ]);
  return (
    <div className={`${styles.view} ${styles.summary}`}>
      <TitledGrid
        title="Patient's Reason for Visit Diagnosis"
        size="medium"
        visibleRows={Math.max(1, rfv.length)}
        rows={rfv}
        action={edit("edit-diagnoses", "Reason for visit diagnoses")}
        columns={[
          col("Eff Date", 110), col("Code", 170), col("Name", 400), col("Alt", 40),
          col("Source", 70), col("Admit", 60), col("Visit", 60),
        ]}
      />
      <TitledGrid
        title="Diagnosis"
        size="medium"
        visibleRows={Math.max(1, dx.length)}
        rows={dx}
        action={edit("edit-diagnoses", "Diagnoses")}
        columns={[col("Eff Date", 110), col("Code", 170), col("Name", 620)]}
      />
      <TitledGrid
        title="HCPCS/CPT"
        size="wide"
        visibleRows={Math.max(1, hcpcs.length)}
        rows={hcpcs}
        action={edit("edit-hcpcs", "HCPCS/CPT")}
        columns={[col("Date", 120), col("Code", 110), col("Name", 520), col("Subcat", 100), col("Qty", 100)]}
      />
      <TitledGrid
        title="APC"
        size="wide"
        action={
          <Button variant="tool" className={styles.titleButton} disabled>
            Review
          </Button>
        }
        columns={[
          col("Date", 120), col("Code", 110), col("Name", 420), col("HCPCS/CPT", 100),
          col("Subcat", 100), col("Qty", 100),
        ]}
      />
    </div>
  );
}
