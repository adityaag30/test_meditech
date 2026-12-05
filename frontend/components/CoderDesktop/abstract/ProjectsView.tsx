"use client";

import { useId, useState } from "react";
import { formatDateTime } from "@/lib/formatDate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { AbstractLookup } from "./AbstractLookups";
import { CodeGrid, type CodeGridColumn } from "./CodeGrid";
import { useAbstractSession } from "./session";
import type { CodedName, ProjectOut } from "./types";
import styles from "./Abstract.module.css";

const COMMENT_LINES = 6;

/** Projects: the account's projects and the comment lines of the current one. */
export function ProjectsView() {
  const { draft, edit } = useAbstractSession();
  const user = useCurrentUser();
  const ids = useId();
  const [row, setRow] = useState(0);
  const [lookupAt, setLookupAt] = useState<number | null>(null);
  if (!draft) return null;
  const projects = draft.projects;
  const current = projects[row];

  const columns: CodeGridColumn<ProjectOut>[] = [
    { label: "Project Description", width: 580, kind: "lookup", pickOnly: true, get: (p) => p.name, onLookup: setLookupAt },
    { label: "Assigned By", width: 240, kind: "readonly", get: (p) => p.assigned_by },
    { label: "Last Edited By", width: 240, kind: "readonly", get: (p) => p.last_edited_by },
    { label: "Last Edit Dt/Tm", width: 240, kind: "readonly", get: (p) => (p.last_edit_at ? formatDateTime(p.last_edit_at) : "") },
  ];

  const setComment = (i: number, text: string) =>
    edit((d) => ({
      ...d,
      projects: d.projects.map((p, j) => {
        if (j !== row) return p;
        const comments = Array.from({ length: COMMENT_LINES }, (_, k) => p.comments[k] ?? "");
        comments[i] = text;
        return { ...p, comments };
      }),
    }));

  return (
    <div className={styles.view}>
      <dl className={`${styles.labelBox} ${styles.totalBox}`}>
        <dt>Total Projects</dt>
        <dd>{projects.length}</dd>
      </dl>
      <CodeGrid
        label="Projects"
        columns={columns}
        rows={projects}
        onChange={(next) => edit((d) => ({ ...d, projects: next }))}
        blank={() => ({ mnemonic: "", name: "", assigned_by: "", last_edited_by: "", last_edit_at: null, comments: [] })}
        visibleRows={1}
        current={row}
        onCurrent={setRow}
        tools="full"
        className={styles.projectsGrid}
      />
      {current ? (
        <section className={styles.commentBox} aria-labelledby={`${ids}-title`}>
          <h3 id={`${ids}-title`} className={styles.plainTitle}>
            {current.name}
          </h3>
          {Array.from({ length: COMMENT_LINES }, (_, i) => (
            <div key={i} className={styles.commentRow}>
              <label htmlFor={`${ids}-c${i}`}>Comments</label>
              <input
                id={`${ids}-c${i}`}
                className={styles.textInput}
                maxLength={80}
                value={current.comments[i] ?? ""}
                onChange={(e) => setComment(i, e.target.value)}
              />
            </div>
          ))}
        </section>
      ) : null}
      {lookupAt !== null ? (
        <AbstractLookup
          kind="project"
          onClose={() => setLookupAt(null)}
          onConfirm={(rows) => {
            const at = lookupAt;
            setLookupAt(null);
            const have = new Set(projects.map((p) => p.mnemonic));
            const added = rows
              .filter((r) => !have.has(r.mnemonic))
              .map((r) => ({
                mnemonic: r.mnemonic, name: r.name, assigned_by: user?.name ?? "", last_edited_by: "",
                last_edit_at: null, comments: [],
              }));
            if (added.length === 0) return;
            edit((d) => {
              const next = [...d.projects];
              next.splice(at, at < next.length ? 1 : 0, ...added);
              return { ...d, projects: next };
            });
            setRow(at);
          }}
        />
      ) : null}
    </div>
  );
}

/** Special Studies: the account's special studies, with when and by whom they were last changed. */
export function SpecialStudiesView() {
  const { draft, edit, abstract } = useAbstractSession();
  const [row, setRow] = useState(0);
  const [lookupAt, setLookupAt] = useState<number | null>(null);
  if (!draft) return null;
  const columns: CodeGridColumn<CodedName>[] = [
    { label: "Special Studies", width: 560, kind: "lookup", pickOnly: true, get: (s) => s.name, onLookup: setLookupAt },
  ];
  return (
    <div className={`${styles.view} ${styles.studies}`}>
      <dl className={`${styles.labelBox} ${styles.studiesBox}`}>
        <dt>Last Edit Dt/Tm</dt>
        <dd>{abstract?.studies_edited_at ? formatDateTime(abstract.studies_edited_at) : ""}</dd>
        <dt>Last User</dt>
        <dd>{abstract?.studies_edited_by}</dd>
      </dl>
      <CodeGrid
        label="Special Studies"
        columns={columns}
        rows={draft.studies}
        onChange={(next) => edit((d) => ({ ...d, studies: next }))}
        blank={() => ({ mnemonic: "", name: "" })}
        visibleRows={9}
        current={row}
        onCurrent={setRow}
        plainHeader
        className={styles.boxGrid}
      />
      {lookupAt !== null ? (
        <AbstractLookup
          kind="special-study"
          onClose={() => setLookupAt(null)}
          onConfirm={(rows) => {
            const at = lookupAt;
            setLookupAt(null);
            const chosen = rows.map((r) => ({ mnemonic: r.mnemonic, name: r.name }));
            if (chosen.length === 0) return;
            edit((d) => {
              const next = [...d.studies];
              next.splice(at, at < next.length ? 1 : 0, ...chosen);
              return { ...d, studies: next };
            });
          }}
        />
      ) : null}
    </div>
  );
}
