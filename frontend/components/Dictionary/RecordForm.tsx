"use client";

import { useId, type CSSProperties, type ReactNode, type RefObject } from "react";
import { FieldText } from "@/components/common/FieldGrid";
import { LookupField } from "@/components/common/LookupField";
import type { AttributeValue, DictionaryInfo, EntryDetail, GrouperVersion } from "@/lib/dictionaries/api";
import type { FieldGroupDef, HierarchyDef, NoteDef, PanelDef, RecordGridDef } from "@/lib/dictionaries/types";
import { FormBody } from "./FormBody";
import { HierarchyPanel } from "./HierarchyPanel";
import styles from "./Dictionary.module.css";
import panelStyles from "./Panels.module.css";

export interface RecordFormProps {
  groups: FieldGroupDef[];
  grids?: RecordGridDef[];
  hierarchy?: HierarchyDef;
  /** Framed panels (key, blocks and grids in product order); replaces the plain sequence. */
  panels?: PanelDef[];
  /** Centre the form in a column this wide (CSS px). */
  formWidth?: number;
  /** Left / right inset of a left-aligned form (CSS px at 1920). */
  formInset?: [number, number];
  keyBoxWidth?: number;
  /** Guidance text below the form. */
  note?: NoteDef;
  info: DictionaryInfo | undefined;
  versionInfo: GrouperVersion | undefined;
  /** Record shown; omitted on the empty screen (key and version are then entered). */
  entry?: EntryDetail;
  editing: boolean;
  draft: Record<string, AttributeValue>;
  onDraftChange: (key: string, value: AttributeValue) => void;
  versionText: string;
  onVersionTextChange: (text: string) => void;
  onVersionSubmit: () => void;
  onVersionLookup: () => void;
  keyText: string;
  onKeyTextChange: (text: string) => void;
  onKeySubmit: () => void;
  onKeyLookup: () => void;
  versionRef: RefObject<HTMLInputElement | null>;
  keyRef: RefObject<HTMLInputElement | null>;
  /** Box variants (DRG Cost Weight and LOS): Version without Code Set, full-width boxes, Name under the key. */
  layout?: {
    versionCodeSet?: boolean;
    wideBoxes?: boolean;
    keyShowsName?: boolean;
    keyShowsNameValue?: boolean;
    keyRequired?: boolean;
    versionBoxWidth?: number;
    keyInputWidth?: number;
    /** Caption of the Version field ("Version" by default). */
    versionLabel?: string;
  };
  /** Qualifier box between Version and the key (ABS Financial Class, Grouper Name). */
  qualifier?: QualifierFieldProps;
  /** Rendered right after the key box (Effective Date box and dated value tables). */
  afterKey?: ReactNode;
  /** Rendered after the blocks and grids (ABS Coder Capacity Effective Date list and capacity grid). */
  afterForm?: ReactNode;
}

export interface QualifierFieldProps {
  label: string;
  required?: boolean;
  text: string;
  onTextChange: (text: string) => void;
  onSubmit: () => void;
  onLookup: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
  /** Shown read-only once a record is loaded. */
  locked: boolean;
}

function RequiredMark({ on }: { on?: boolean }) {
  return on ? <span aria-hidden="true">* </span> : null;
}

/** Main tab: Version / Code Set box, key box and the definition's blue-label field blocks. */
export function RecordForm(props: RecordFormProps) {
  const { info, entry, versionInfo } = props;
  const versionId = useId();
  const codeSetId = useId();
  const keyId = useId();
  const keyLabel = info?.key_label ?? "";

  const layout = props.layout ?? {};
  const showCodeSet = layout.versionCodeSet !== false;
  const wide = layout.wideBoxes ? styles.wideBox : "";
  const nameId = useId();
  const keyInPanel = Boolean(props.panels?.some((p) => p.items.includes("key")));
  const keyFields = (
    <>
      <label htmlFor={keyId} className={styles.boxLabel}>
        <RequiredMark on={layout.keyRequired} />
        {keyLabel}
      </label>
      {entry ? (
        <input
          id={keyId}
          className={styles.readonlyInput}
          value={layout.keyShowsNameValue ? entry.name : entry.mnemonic}
          readOnly
        />
      ) : (
        <LookupField
          ref={props.keyRef}
          id={keyId}
          lookupLabel={`Look up ${keyLabel}`}
          value={props.keyText}
          onChange={(e) => props.onKeyTextChange(e.target.value)}
          onLookup={props.onKeyLookup}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              props.onKeySubmit();
            }
          }}
        />
      )}
      {layout.keyShowsName ? (
        <>
          <span id={nameId} className={styles.boxLabel}>
            Name
          </span>
          <input aria-labelledby={nameId} className={styles.readonlyInput} value={entry?.name ?? ""} readOnly />
        </>
      ) : null}
    </>
  );
  const keyBox = (
    <div
      className={`${styles.box} ${styles.keyBox} ${wide}`}
      style={{
        ...(props.keyBoxWidth ? { maxWidth: `${props.keyBoxWidth}px` } : {}),
        ...(layout.keyInputWidth ? { gridTemplateColumns: `max-content minmax(0, ${layout.keyInputWidth}px)` } : {}),
      }}
    >
      {keyFields}
    </div>
  );
  const formStyle = props.formWidth
    ? ({ "--form-width": String(props.formWidth) } as CSSProperties)
    : props.formInset
      ? ({ "--form-inset-l": String(props.formInset[0]), "--form-inset-r": String(props.formInset[1]) } as CSSProperties)
      : undefined;
  return (
    <div className={`${styles.form} ${props.formWidth ? styles.formCentered : ""}`} style={formStyle}>
      {info?.versioned ? (
        <div
          className={`${styles.box} ${styles.versionBox} ${showCodeSet ? "" : styles.versionOnly} ${wide}`}
          style={layout.versionBoxWidth ? { maxWidth: `${layout.versionBoxWidth}px` } : undefined}
        >
          <label htmlFor={versionId} className={styles.boxLabel}>
            {layout.versionLabel ?? "Version"}
          </label>
          {entry ? (
            <FieldText muted>{versionInfo?.name ?? ""}</FieldText>
          ) : (
            <LookupField
              ref={props.versionRef}
              id={versionId}
              lookupLabel={`Look up ${layout.versionLabel ?? "Version"}`}
              value={props.versionText}
              onChange={(e) => props.onVersionTextChange(e.target.value)}
              onLookup={props.onVersionLookup}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  props.onVersionSubmit();
                }
              }}
            />
          )}
          {showCodeSet ? (
            <>
              <span id={codeSetId} className={styles.boxLabel}>
                Code Set
              </span>
              <span aria-labelledby={codeSetId} className={styles.boxValue}>
                <FieldText muted>{versionInfo?.code_set ?? ""}</FieldText>
              </span>
            </>
          ) : null}
        </div>
      ) : null}

      {props.qualifier ? <QualifierBox {...props.qualifier} wide={wide} /> : null}

      {keyInPanel ? null : keyBox}

      {props.afterKey}

      <FormBody
        groups={props.groups}
        grids={props.grids}
        panels={props.panels}
        entry={entry}
        editing={props.editing}
        draft={props.draft}
        onDraftChange={props.onDraftChange}
        keyLabel={keyLabel}
        renderKey={(framed) =>
          framed ? (
            <div
              className={panelStyles.keyRow}
              style={
                layout.keyInputWidth
                  ? { gridTemplateColumns: `max-content minmax(0, ${layout.keyInputWidth}px)` }
                  : undefined
              }
            >
              {keyFields}
            </div>
          ) : (
            keyBox
          )
        }
      />
      {props.afterForm}
      {props.note ? <FormNote note={props.note} /> : null}
      {props.hierarchy ? (
        <HierarchyPanel def={props.hierarchy} value={entry?.attributes[props.hierarchy.attribute]} />
      ) : null}
    </div>
  );
}

function QualifierBox({ wide, ...q }: QualifierFieldProps & { wide: string }) {
  const id = useId();
  return (
    <div className={`${styles.box} ${styles.keyBox} ${wide}`}>
      <label htmlFor={id} className={styles.boxLabel}>
        <RequiredMark on={q.required} />
        {q.label}
      </label>
      {q.locked ? (
        <input id={id} className={styles.readonlyInput} value={q.text} readOnly />
      ) : (
        <LookupField
          ref={q.inputRef}
          id={id}
          lookupLabel={`Look up ${q.label}`}
          value={q.text}
          onChange={(e) => q.onTextChange(e.target.value)}
          onLookup={q.onLookup}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              q.onSubmit();
            }
          }}
        />
      )}
    </div>
  );
}

function FormNote({ note }: { note: NoteDef }) {
  const id = useId();
  return (
    <section className={styles.note} aria-labelledby={id}>
      <h2 id={id} className={styles.noteTitle}>
        {note.title}
      </h2>
      {note.paragraphs.map((p, i) => (
        <p key={i} className={p.indent ? styles.noteIndent : undefined}>
          {p.lines.map((line, j) => (
            <span key={j} className={styles.noteLine}>
              {line}
            </span>
          ))}
        </p>
      ))}
    </section>
  );
}
