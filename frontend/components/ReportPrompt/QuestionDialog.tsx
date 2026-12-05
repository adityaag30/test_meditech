"use client";

import { useEffect, useId, useState } from "react";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { parseShortDate } from "@/lib/formatDate";
import { ChoiceField } from "./ChoiceField";
import styles from "./ReportPrompt.module.css";

export interface PatientQuestion {
  search: string;
  sort: "name" | "birthdate";
}

export interface QuestionAnswer {
  birthSex: string;
  /** MM/DD/YYYY, or "" when not answered. */
  birthdate: string;
}

export interface QuestionDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (answer: QuestionAnswer) => void;
}

/** "Question" asked when a name is typed into Med Rec Num: Birth Sex and Birthdate narrow the patient search. */
export function QuestionDialog({ open, onClose, onConfirm }: QuestionDialogProps) {
  const id = useId();
  const [birthSex, setBirthSex] = useState("");
  const [birthdate, setBirthdate] = useState("");

  useEffect(() => {
    if (open) {
      setBirthSex("");
      setBirthdate("");
    }
  }, [open]);

  const parsed = birthdate.trim() ? parseShortDate(birthdate) : "";
  const confirm = () => {
    if (parsed === null) return;
    const [y, m, d] = parsed ? parsed.split("-") : [];
    onConfirm({ birthSex, birthdate: parsed ? `${m}/${d}/${y}` : "" });
  };

  return (
    <Modal
      open={open}
      title="Question"
      onClose={onClose}
      width={620}
      height={340}
      footerEnd={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button disabled={parsed === null} onClick={confirm}>
            OK
          </Button>
        </>
      }
    >
      <div className={styles.questionBody}>
        <div className={`${styles.group} ${styles.questionGroup}`}>
          <span id={`${id}-sex`} className={styles.label}>
            Birth Sex
          </span>
          <ChoiceField labelId={`${id}-sex`} value={birthSex} options={["M", "F", "U"]} onChange={setBirthSex} />
          <label htmlFor={`${id}-dob`} className={styles.label}>
            Birthdate
          </label>
          <input
            id={`${id}-dob`}
            className={styles.text}
            value={birthdate}
            maxLength={10}
            autoComplete="off"
            aria-invalid={parsed === null}
            onChange={(e) => setBirthdate(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                confirm();
              }
            }}
          />
        </div>
      </div>
    </Modal>
  );
}
