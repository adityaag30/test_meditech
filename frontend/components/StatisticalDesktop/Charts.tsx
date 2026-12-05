"use client";

import styles from "./StatisticalDesktop.module.css";

/** Round axis maximum and tick step for `max` (0, 50, 100 … / 0, 1K, 2K …). */
export function niceScale(max: number, ticks = 5): { top: number; step: number } {
  if (max <= 0) return { top: ticks, step: 1 };
  const raw = max / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  return { top: Math.ceil(max / step) * step, step };
}

const tickLabel = (v: number) => (v >= 1000 && v % 1000 === 0 ? `${v / 1000}K` : v.toLocaleString("en-US"));

export interface BarChartProps {
  title: string;
  rows: Array<{ label: string; count: number }>;
}

/** Horizontal bar chart of a drill-down (category labels at the left, count axis below). */
export function BarChart({ title, rows }: BarChartProps) {
  const { top, step } = niceScale(Math.max(0, ...rows.map((r) => r.count)));
  const labelW = 200;
  const plotW = 500;
  const rowH = 37;
  const h = rows.length * rowH + 30;
  const x = (v: number) => labelW + (v / top) * plotW;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  return (
    <figure className={styles.chart}>
      <figcaption className={styles.chartTitle}>{title}</figcaption>
      <svg viewBox={`0 0 ${labelW + plotW + 20} ${h}`} className={styles.chartSvg} role="img" aria-label={title}>
        <rect x={labelW} y={4} width={plotW} height={rows.length * rowH} fill="#c9cfd5" stroke="#8f9aa6" />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={4} y2={4 + rows.length * rowH} stroke="#9aa5b1" strokeWidth="1" />
            <text x={x(t)} y={h - 8} textAnchor="middle" className={styles.axisText}>
              {tickLabel(t)}
            </text>
          </g>
        ))}
        {rows.map((r, i) => (
          <g key={r.label}>
            <text x={labelW - 6} y={4 + i * rowH + rowH / 2 + 5} textAnchor="end" className={styles.axisText}>
              {r.label}
            </text>
            <rect x={labelW} y={4 + i * rowH + 6} width={Math.max(0, x(r.count) - labelW)} height={rowH - 12} fill="#1325dd">
              <title>{`${r.label}: ${r.count.toLocaleString("en-US")}`}</title>
            </rect>
          </g>
        ))}
      </svg>
    </figure>
  );
}

export interface LineChartProps {
  title: string;
  labels: string[];
  values: number[];
}

/** Line chart of one grid row (or the Total row) across the period columns. */
export function LineChart({ title, labels, values }: LineChartProps) {
  const { top, step } = niceScale(Math.max(0, ...values));
  const left = 60;
  const w = 1180;
  const h = 300;
  const plotH = h - 40;
  const n = Math.max(1, values.length - 1);
  const x = (i: number) => left + (i / n) * (w - left - 20);
  const y = (v: number) => 10 + plotH - (v / top) * plotH;
  const yTicks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const every = Math.max(1, Math.ceil(labels.length / 6));
  const points = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  return (
    <figure className={`${styles.chart} ${styles.lineChart}`}>
      <figcaption className={styles.chartTitle}>{title}</figcaption>
      <svg viewBox={`0 0 ${w} ${h + 20}`} className={styles.chartSvg} role="img" aria-label={title}>
        <rect x={left} y={10} width={w - left - 20} height={plotH} fill="#c9cfd5" stroke="#5f6a76" />
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={left} x2={w - 20} y1={y(t)} y2={y(t)} stroke="#9aa5b1" />
            <text x={left - 6} y={y(t) + 4} textAnchor="end" className={styles.axisText}>
              {tickLabel(t)}
            </text>
          </g>
        ))}
        {labels.map((l, i) =>
          i % every === 0 || i === labels.length - 1 ? (
            <g key={l}>
              <line x1={x(i)} x2={x(i)} y1={10} y2={10 + plotH} stroke="#9aa5b1" />
              <text x={x(i)} y={h + 8} textAnchor="middle" className={styles.axisText}>
                {l}
              </text>
            </g>
          ) : null,
        )}
        <polyline points={points} fill="none" stroke="#2a3fb5" strokeWidth="1.5" />
        {values.map((v, i) => (
          <circle key={labels[i] ?? i} cx={x(i)} cy={y(v)} r="2.6" fill="#1b2a8f">
            <title>{`${labels[i]}: ${v.toLocaleString("en-US")}`}</title>
          </circle>
        ))}
      </svg>
    </figure>
  );
}
