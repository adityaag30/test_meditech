"use client";

import { useState, type CSSProperties } from "react";
import { Tabs } from "@/components/common/Tabs";
import type { TabDef, TabFormDef } from "@/lib/dictionaries/types";
import { FormBody, type FormValues } from "./FormBody";
import styles from "./Dictionary.module.css";

/** A tab laid out as its own blocks and grids (ABS Access Patient Class / desktop tabs), with optional sub-tabs. */
export function TabForm({ tab, ...values }: FormValues & { tab: TabDef }) {
  const subTabs = tab.subTabs ?? [];
  const [sub, setSub] = useState(subTabs[0]?.id ?? "");
  if (subTabs.length) {
    const current = subTabs.find((t) => t.id === sub) ?? subTabs[0];
    return (
      <div className={styles.subTabs}>
        <Tabs tabs={subTabs} selected={current.id} onSelect={setSub} label={`${tab.label} sections`}>
          <FormSection key={current.id} form={current.form} {...values} />
        </Tabs>
      </div>
    );
  }
  return tab.form ? <FormSection form={tab.form} {...values} /> : null;
}

function FormSection({ form, ...values }: FormValues & { form: TabFormDef }) {
  const style = form.formWidth ? ({ "--form-width": String(form.formWidth) } as CSSProperties) : undefined;
  return (
    <div className={`${styles.form} ${form.formWidth ? styles.formCentered : ""}`} style={style}>
      {form.intro ? (
        <p className={styles.tabIntro}>
          {form.intro.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      ) : null}
      <FormBody groups={form.groups} grids={form.grids} panels={form.panels} {...values} />
    </div>
  );
}
