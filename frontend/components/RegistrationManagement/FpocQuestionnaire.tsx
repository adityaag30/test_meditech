import type { RegistrationFpoc } from "@/lib/registration";
import styles from "./RegistrationManagement.module.css";

type Layout = "inline" | "stacked";

interface Question {
  key: keyof RegistrationFpoc;
  label: string;
  layout: Layout;
  /** Width of the answer cell (CSS length), as drawn on the form. */
  width: string;
}

// Rows of the Accessibility page; questions sharing a row sit side by side.
const ROWS: Question[][] = [
  [{ key: "accessibility_needs", label: "Does the patient have accessibility needs", layout: "inline", width: "30px" }],
  [{ key: "accessibility_needs_detail", label: "Accessibility needs", layout: "stacked", width: "505px" }],
  [{ key: "language_services", label: "Language services", layout: "inline", width: "508px" }],
  [{ key: "language_services_type", label: "Language services type", layout: "stacked", width: "503px" }],
  [{ key: "language_waiver_signed", label: "If language services declined, was waiver signed", layout: "inline", width: "495px" }],
  [{ key: "other_aux_aids_detail", label: "Other auxiliary aids detail", layout: "inline", width: "497px" }],
  [{ key: "additional_language_detail", label: "Additional language services detail", layout: "inline", width: "497px" }],
  [
    { key: "advance_directive", label: "Do you have an advance directive", layout: "inline", width: "30px" },
    { key: "advance_directive_absent", label: "In absence of advance directives, patient", layout: "inline", width: "230px" },
  ],
  [{ key: "research_study", label: "Pt in Research Study?", layout: "inline", width: "500px" }],
];

/** FPOC section, Accessibility page: the account's questionnaire answers (read-only). */
export function FpocQuestionnaire({ fpoc }: { fpoc: RegistrationFpoc }) {
  return (
    <section className={styles.fpoc} aria-label="FPOC questionnaire">
      <div className={styles.subTabs}>
        <button type="button" className={styles.sectionTab} aria-current="page">
          Accessibility
        </button>
        <button type="button" className={styles.sectionTab} disabled>
          FPOC
        </button>
      </div>
      <div className={styles.questions}>
        {ROWS.map((row) => (
          <dl key={row[0].key} className={styles.questionRow}>
            {row.map((q) => (
              <div key={q.key} className={q.layout === "stacked" ? styles.questionStacked : styles.question}>
                <dt className={styles.questionLabel}>{q.label}</dt>
                <dd className={styles.answer} style={q.layout === "inline" ? { width: q.width } : undefined}>
                  {fpoc[q.key]}
                </dd>
              </div>
            ))}
          </dl>
        ))}
      </div>
    </section>
  );
}
