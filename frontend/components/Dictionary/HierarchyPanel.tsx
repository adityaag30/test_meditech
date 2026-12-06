"use client";

import { useEffect, useId, useState } from "react";
import type { AttributeValue } from "@/lib/dictionaries/api";
import type { HierarchyDef } from "@/lib/dictionaries/types";
import styles from "./Hierarchy.module.css";

function toRows(value: AttributeValue | undefined): string[][] {
  if (!Array.isArray(value)) return [];
  return value.filter((row): row is string[] => Array.isArray(row));
}

function distinct(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean)));
}

/**
 * Stepped list boxes of a hierarchy attribute: each level lists the values under the value picked
 * one level up (HCC Category → HCC Parent Code → HCC Child Code).
 */
export function HierarchyPanel({ def, value }: { def: HierarchyDef; value: AttributeValue | undefined }) {
  const titleId = useId();
  const rows = toRows(value);
  const [picked, setPicked] = useState<string[]>([]);
  useEffect(() => setPicked([]), [value]);

  // Options of each level, narrowed by the values picked (or defaulted) above it.
  const levels: Array<{ options: string[]; current: string | undefined }> = [];
  let scope = rows;
  def.levels.forEach((_, depth) => {
    const options = distinct(scope.map((r) => r[depth] ?? ""));
    const current = picked[depth] && options.includes(picked[depth]) ? picked[depth] : options[0];
    levels.push({ options, current });
    scope = scope.filter((r) => r[depth] === current);
  });

  const pick = (depth: number, option: string) => setPicked([...levels.slice(0, depth).map((l) => l.current ?? ""), option]);

  return (
    <section className={styles.panel} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        {def.title}
      </h2>
      <div className={styles.levels}>
        {def.levels.map((label, depth) => (
          <HierarchyLevel
            key={label}
            label={label}
            indent={depth * def.step}
            options={levels[depth].options}
            current={levels[depth].current}
            onPick={(option) => pick(depth, option)}
          />
        ))}
      </div>
    </section>
  );
}

function HierarchyLevel({
  label,
  indent,
  options,
  current,
  onPick,
}: {
  label: string;
  indent: number;
  options: string[];
  current: string | undefined;
  onPick: (option: string) => void;
}) {
  const labelId = useId();
  return (
    <div className={styles.level} style={{ marginLeft: `min(${indent}px, ${indent / 16}vw)` }}>
      <p id={labelId} className={styles.levelHeader}>
        {label}
      </p>
      <ul className={`${styles.list} scroll-rail`} aria-labelledby={labelId}>
        {options.length === 0 ? <li className={styles.empty} aria-hidden="true" /> : null}
        {options.map((option) => (
          <li key={option}>
            <button
              type="button"
              className={styles.option}
              aria-pressed={option === current}
              onClick={() => onPick(option)}
            >
              {option}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
