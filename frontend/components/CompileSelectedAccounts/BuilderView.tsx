"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useId, useMemo, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { errorLines } from "@/components/Dictionary/errors";
import { fetcher, mutationFetcher } from "@/lib/fetcher";
import { dictionaryKeys, type Facility, type Page } from "@/lib/dictionaries/api";
import { CompileScreen } from "./CompileScreen";
import { CriteriaGrid } from "./CriteriaGrid";
import { EditValues } from "./EditValues";
import { DataFieldLookup } from "./Lookups";
import {
  compileHref,
  compileOrigin,
  emptyRow,
  selectionKeys,
  type CompileType,
  type DataFieldDef,
  type EditRow,
  type LimitType,
  type LimitWithin,
  type SelectionFileDetail,
  type SelectionFileSave,
} from "./types";
import styles from "./CompileSelectedAccounts.module.css";

interface Form {
  title: string;
  facilities: string[];
  compile_type: CompileType;
  copy_from: string;
  limit_type: LimitType;
  limit_within: LimitWithin;
  limit_count: string;
  sort_fields: EditRow[];
  data_fields: EditRow[];
}

function fromFile(f: SelectionFileDetail): Form {
  return {
    title: f.title,
    facilities: f.facilities.map((x) => x.mnemonic),
    compile_type: f.compile_type,
    copy_from: f.copy_from_file_number ? String(f.copy_from_file_number) : "",
    limit_type: f.limit_type,
    limit_within: f.limit_within,
    limit_count: f.limit_count ? String(f.limit_count) : "",
    sort_fields: f.sort_fields,
    data_fields: f.data_fields,
  };
}

const strip = (r: EditRow) => ({
  field_key: r.field_key,
  operator: r.operator,
  from_value: r.from_value,
  thru_value: r.thru_value,
  thru_exact: r.thru_exact,
  values: r.values,
});

export interface BuilderViewProps {
  /** The file being recompiled; omitted for a new file. */
  file?: SelectionFileDetail;
}

/** Selection file builder: title, copy-from, facilities, compile type, sort fields, limits, data fields. */
export function BuilderView({ file }: BuilderViewProps) {
  const id = useId();
  const router = useRouter();
  const origin = compileOrigin(useSearchParams().get("from"));
  const { mutate } = useSWRConfig();
  const { data: facPage } = useSWR<Page<Facility> | undefined>(
    dictionaryKeys.facilities({ sort: "name" }),
    fetcher<Page<Facility>>,
  );
  const { data: catalog } = useSWR<{ items: DataFieldDef[] } | undefined>(selectionKeys.dataFields(""), fetcher<{ items: DataFieldDef[] }>);
  const facilities = useMemo(() => (facPage?.items ?? []).filter((f) => f.active), [facPage]);
  const [form, setForm] = useState<Form | null>(file ? fromFile(file) : null);
  const current: Form = form ?? {
    title: "",
    facilities: facilities.map((f) => f.mnemonic),
    compile_type: "Patient",
    copy_from: "",
    limit_type: "",
    limit_within: "",
    limit_count: "",
    sort_fields: [],
    data_fields: [],
  };
  const update = (patch: Partial<Form>) => setForm({ ...current, ...patch });
  const [selected, setSelected] = useState<{ section: "sort" | "data"; index: number } | null>(null);
  const [editing, setEditing] = useState<number | null>(null);
  const [lookup, setLookup] = useState<"sort" | "data" | null>(null);
  const [errors, setErrors] = useState<string[] | null>(null);
  const [warn, setWarn] = useState(false);
  const [busy, setBusy] = useState(false);
  const fieldDefs = useMemo(() => new Map((catalog?.items ?? []).map((f) => [f.key, f])), [catalog]);

  const rows = (section: "sort" | "data") => (section === "sort" ? current.sort_fields : current.data_fields);
  const setRows = (section: "sort" | "data", next: EditRow[]) =>
    update(section === "sort" ? { sort_fields: next } : { data_fields: next });

  const move = (section: "sort" | "data", step: number) => {
    if (!selected || selected.section !== section) return;
    const list = [...rows(section)];
    const to = selected.index + step;
    if (to < 0 || to >= list.length) return;
    [list[selected.index], list[to]] = [list[to], list[selected.index]];
    setRows(section, list);
    setSelected({ section, index: to });
  };
  const remove = (section: "sort" | "data") => {
    if (!selected || selected.section !== section) return;
    setRows(section, rows(section).filter((_, i) => i !== selected.index));
    setSelected(null);
  };

  const copyFrom = async (text: string) => {
    const n = Number(text);
    if (!text.trim() || !Number.isInteger(n) || n < 1) return;
    try {
      const src = await fetcher<SelectionFileDetail>(selectionKeys.file(n));
      if (src) setForm({ ...fromFile(src), title: current.title, copy_from: text });
    } catch (err) {
      setErrors(errorLines(err));
    }
  };

  const missing = (): string[] => {
    const m: string[] = [];
    if (!current.title.trim()) m.push("Title");
    if (!current.facilities.length) m.push("Facility");
    if (!current.sort_fields.length) m.push("Sort Field");
    if (!current.data_fields.length) m.push("Data Field");
    if (current.limit_type && !current.limit_within) m.push("Limit Within");
    if (current.limit_type && !Number(current.limit_count)) m.push("Limit to X Accounts");
    return m;
  };

  const runCompile = async () => {
    setWarn(false);
    setBusy(true);
    const body: SelectionFileSave = {
      file_number: file?.file_number ?? null,
      title: current.title.trim(),
      facilities: current.facilities,
      compile_type: current.compile_type,
      copy_from_file_number: current.copy_from ? Number(current.copy_from) : null,
      limit_type: current.limit_type,
      limit_within: current.limit_type ? current.limit_within : "",
      limit_count: current.limit_type ? Number(current.limit_count) : null,
      sort_fields: current.sort_fields.map(strip),
      data_fields: current.data_fields.map(strip),
    };
    try {
      const saved = await mutationFetcher<SelectionFileDetail>(selectionKeys.compile(), { arg: { ...body } });
      if (saved) {
        await mutate(selectionKeys.file(saved.file_number), saved, { revalidate: false });
        await mutate((key) => typeof key === "string" && (key.startsWith("/api/selection-files?") || key === selectionKeys.base || key.startsWith("/api/submission-desktop/")));
        router.push(compileHref(origin, { file: saved.file_number }));
      }
    } catch (err) {
      setErrors(errorLines(err));
    } finally {
      setBusy(false);
    }
  };

  const onCompile = () => {
    const m = missing();
    if (m.length) {
      setErrors([m.length === 1 ? "A field needs to be filled in." : `${m.length} fields need to be filled in.`, ...m.map((x) => `${x} on Main`)]);
      return;
    }
    if (!current.data_fields.some((r) => r.indexed)) setWarn(true);
    else void runCompile();
  };

  const editRow = editing !== null ? current.data_fields[editing] : null;
  const caption = `DataBase: ABS,  File # ${file?.file_number ?? ""},  Title: ${file?.title ?? ""}`;
  const allChecked = facilities.length > 0 && facilities.every((f) => current.facilities.includes(f.mnemonic));

  return (
    <CompileScreen
      caption={caption}
      footer={{
        center: editRow ? null : (
          <>
            <Button disabled>Edit a Sort</Button>
            <Button disabled>Insert a Key</Button>
            <Button disabled={selected?.section !== "data"} onClick={() => selected && setEditing(selected.index)}>
              Edit Values
            </Button>
          </>
        ),
        end: editRow ? (
          <Button onClick={() => setEditing(null)}>OK</Button>
        ) : (
          <>
            <Button onClick={() => router.push(compileHref(origin, file ? { file: file.file_number } : {}))}>Cancel</Button>
            <Button onClick={onCompile} disabled={busy}>
              Compile
            </Button>
          </>
        ),
      }}
    >
      {editRow && editing !== null ? (
        <EditValues
          row={editRow}
          field={fieldDefs.get(editRow.field_key)}
          onChange={(r) => setRows("data", current.data_fields.map((x, i) => (i === editing ? r : x)))}
        />
      ) : (
        <div className={styles.stack}>
          <div className={`${styles.box} ${styles.w78}`}>
            <div className={styles.fieldRow}>
              <label className={styles.label} htmlFor={`${id}-num`}>
                File Number
              </label>
              <input id={`${id}-num`} className={styles.input} readOnly value={file?.file_number ?? ""} />
            </div>
            <div className={styles.fieldRow}>
              <label className={`${styles.label} ${styles.req}`} htmlFor={`${id}-title`}>
                Title
              </label>
              <input id={`${id}-title`} className={styles.input} maxLength={80} value={current.title} onChange={(e) => update({ title: e.target.value })} />
            </div>
          </div>
          <div className={`${styles.box} ${styles.w58}`}>
            <div className={`${styles.fieldRow} ${styles.fieldRowWide}`}>
              <label className={styles.label} htmlFor={`${id}-sel`}>
                Copy from Selection
              </label>
              <input id={`${id}-sel`} className={styles.input} disabled value="" />
            </div>
            <div className={`${styles.fieldRow} ${styles.fieldRowWide}`}>
              <label className={styles.label} htmlFor={`${id}-copy`}>
                Copy from File Number
              </label>
              <input
                id={`${id}-copy`}
                className={styles.input}
                inputMode="numeric"
                value={current.copy_from}
                onChange={(e) => update({ copy_from: e.target.value.replace(/\D/g, "") })}
                onBlur={(e) => void copyFrom(e.target.value)}
              />
            </div>
            <div className={`${styles.fieldRow} ${styles.fieldRowWide}`}>
              <label className={styles.label} htmlFor={`${id}-wl`}>
                Copy From Worklist
              </label>
              <input id={`${id}-wl`} className={styles.input} disabled value="" />
            </div>
          </div>
          <div className={styles.facilityRow}>
            <div className={styles.scroll}>
              <table className={styles.grid} aria-label="Facilities">
                <colgroup>
                  <col className={styles.checkCol} />
                  <col />
                </colgroup>
                <thead>
                  <tr>
                    <th scope="col">
                      <input
                        type="checkbox"
                        className={styles.check}
                        aria-label="Select every facility"
                        checked={allChecked}
                        onChange={(e) => update({ facilities: e.target.checked ? facilities.map((f) => f.mnemonic) : [] })}
                      />
                    </th>
                    <th scope="col">Facility</th>
                  </tr>
                </thead>
                <tbody>
                  {facilities.map((f) => (
                    <tr key={f.mnemonic}>
                      <td>
                        <input
                          type="checkbox"
                          id={`${id}-fac-${f.mnemonic}`}
                          className={styles.check}
                          checked={current.facilities.includes(f.mnemonic)}
                          onChange={(e) =>
                            update({
                              facilities: e.target.checked
                                ? [...current.facilities, f.mnemonic]
                                : current.facilities.filter((m) => m !== f.mnemonic),
                            })
                          }
                        />
                      </td>
                      <td>
                        <label htmlFor={`${id}-fac-${f.mnemonic}`}>{f.name}</label>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <fieldset className={styles.radioBox}>
              <legend className={styles.req}>Compile Type</legend>
              {(["Patient", "Statistical"] as const).map((t) => (
                <label key={t} className={styles.radioLine}>
                  <input type="radio" name={`${id}-type`} checked={current.compile_type === t} onChange={() => update({ compile_type: t })} />
                  {t}
                </label>
              ))}
            </fieldset>
          </div>
          {(["sort", "data"] as const).map((section) => (
            <div key={section} className={section === "sort" ? styles.w78 : undefined}>
              {section === "data" ? <LimitBlock id={id} form={current} update={update} /> : null}
              <CriteriaGrid
                section={section}
                rows={rows(section)}
                minRows={section === "sort" ? 4 : 9}
                editable
                current={selected?.section === section ? selected.index : null}
                onSelect={(index) => setSelected({ section, index })}
                onAdd={() => setLookup(section)}
                onEditValues={(index) => {
                  setSelected({ section, index });
                  setEditing(index);
                }}
              />
              <div className={styles.rowTools} role="group" aria-label={`${section === "sort" ? "Sort Field" : "Data Field"} rows`}>
                <button type="button" className={styles.tool} aria-label="Add a row" onClick={() => setLookup(section)}>
                  +
                </button>
                {section === "sort" ? (
                  <>
                    <button type="button" className={styles.tool} aria-label="Move row up" onClick={() => move(section, -1)} disabled={selected?.section !== section}>
                      ↑
                    </button>
                    <button type="button" className={styles.tool} aria-label="Move row down" onClick={() => move(section, 1)} disabled={selected?.section !== section}>
                      ↓
                    </button>
                  </>
                ) : null}
                <button type="button" className={styles.tool} aria-label="Delete row" onClick={() => remove(section)} disabled={selected?.section !== section}>
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <DataFieldLookup
        open={lookup !== null}
        title={lookup === "sort" ? "Sort Field Lookup" : "Data Field Lookup"}
        onClose={() => setLookup(null)}
        onConfirm={(f) => {
          if (lookup) {
            const next = [...rows(lookup), emptyRow(f, lookup)];
            setRows(lookup, next);
            setSelected({ section: lookup, index: next.length - 1 });
          }
          setLookup(null);
        }}
      />
      <ErrorDialog open={errors !== null} onClose={() => setErrors(null)} lines={errors ?? []} />
      <ErrorDialog
        open={warn}
        title="Warning"
        icon="warning"
        width={560}
        onClose={() => setWarn(false)}
        onYes={() => void runCompile()}
        lines={["None of these data fields are indexed so the search may take a long time.", "Continue?"]}
      />
    </CompileScreen>
  );
}

function LimitBlock({ id, form, update }: { id: string; form: Form; update: (p: Partial<Form>) => void }) {
  return (
    <div className={`${styles.box} ${styles.w58}`} style={{ marginBottom: 10 }}>
      <div className={`${styles.fieldRow} ${styles.fieldRowWide}`}>
        <label className={styles.label} htmlFor={`${id}-lt`}>
          Limit Type
        </label>
        <select
          id={`${id}-lt`}
          className={styles.input}
          value={form.limit_type}
          onChange={(e) => update({ limit_type: e.target.value as LimitType })}
        >
          <option value="" />
          <option value="Sampling of Accounts">Sampling of Accounts</option>
        </select>
      </div>
      <div className={`${styles.fieldRow} ${styles.fieldRowWide}`}>
        <label className={`${styles.label} ${styles.req}`} htmlFor={`${id}-lw`}>
          Limit Within
        </label>
        <select
          id={`${id}-lw`}
          className={styles.input}
          value={form.limit_within}
          disabled={!form.limit_type}
          onChange={(e) => update({ limit_within: e.target.value as LimitWithin })}
        >
          <option value="" />
          <option value="All">All</option>
        </select>
      </div>
      <div className={`${styles.fieldRow} ${styles.fieldRowWide}`}>
        <label className={`${styles.label} ${styles.req}`} htmlFor={`${id}-lx`}>
          Limit to X Accounts
        </label>
        <input
          id={`${id}-lx`}
          className={styles.input}
          inputMode="numeric"
          disabled={!form.limit_type}
          value={form.limit_count}
          onChange={(e) => update({ limit_count: e.target.value.replace(/\D/g, "").slice(0, 5) })}
        />
      </div>
    </div>
  );
}
