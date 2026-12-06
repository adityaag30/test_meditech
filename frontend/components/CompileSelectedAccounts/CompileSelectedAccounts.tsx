"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import useSWR from "swr";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { fetcher, FetchError } from "@/lib/fetcher";
import { BuilderView } from "./BuilderView";
import { CompileScreen } from "./CompileScreen";
import { FileNumberLookup } from "./Lookups";
import { CompileHeader, SelectionFileSummary } from "./SelectionFileSummary";
import { compileHref, compileOrigin, selectionKeys, type SelectionFileDetail } from "./types";
import styles from "./CompileSelectedAccounts.module.css";

/** Compile Selected Accounts: load a selection file by number, or build / recompile one (`?mode=edit`). */
export function CompileSelectedAccounts() {
  const params = useSearchParams();
  const fileParam = Number(params.get("file") ?? "");
  const fileNumber = Number.isInteger(fileParam) && fileParam > 0 ? fileParam : null;
  const mode = params.get("mode");
  const { data: file, error } = useSWR<SelectionFileDetail | undefined>(
    fileNumber ? selectionKeys.file(fileNumber) : null,
    fetcher<SelectionFileDetail>,
  );

  if (mode === "new") return <BuilderView key="new" />;
  if (mode === "edit" && file) return <BuilderView key={`edit-${file.file_number}`} file={file} />;
  return <LoadView key={fileNumber ?? "empty"} file={file} fileNumber={fileNumber} notFound={(params.has("file") && !fileNumber) || (error instanceof FetchError && error.status === 404)} />;
}

function LoadView({ file, fileNumber, notFound }: { file: SelectionFileDetail | undefined; fileNumber: number | null; notFound: boolean }) {
  const id = useId();
  const router = useRouter();
  const origin = compileOrigin(useSearchParams().get("from"));
  const [text, setText] = useState(fileNumber ? String(fileNumber) : "");
  const [lookupOpen, setLookupOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const load = (value: string) => {
    const n = Number(value.trim());
    if (!value.trim()) return;
    setDismissed(false);
    router.push(compileHref(origin, { file: Number.isInteger(n) && n > 0 ? n : 0 }));
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      load(text);
    }
  };
  const caption = file ? `DataBase: ABS,  File # ${file.file_number},  Title: ${file.title}` : undefined;

  return (
    <CompileScreen
      caption={caption}
      flush
      footer={{
        start: (
          <>
            {/* Drawn enabled as in the product; their background-job screens are not part of this routine. */}
            <Button aria-disabled="true">List Status</Button>
            <Button aria-disabled="true" className={styles.twoLine}>
              Halt Background
              <br />
              Selection Files
            </Button>
          </>
        ),
        center: (
          <>
            <Button onClick={() => router.push(compileHref(origin, { mode: "new" }))}>New File</Button>
            <Button disabled>Recheck</Button>
            <Button disabled={!file} onClick={() => file && router.push(compileHref(origin, { file: file.file_number, mode: "edit" }))}>
              Recompile
            </Button>
          </>
        ),
        end: (
          <Button disabled={!file} onClick={() => router.push(compileHref(origin))}>
            Cancel
          </Button>
        ),
      }}
    >
      <div className={styles.stack}>
        <div className={styles.fileNumberPanel}>
          <label className={styles.label} htmlFor={`${id}-file`}>
            File Number
          </label>
          <div className={styles.pickWrap}>
            <input
              ref={inputRef}
              id={`${id}-file`}
              className={styles.input}
              inputMode="numeric"
              autoComplete="off"
              value={text}
              onChange={(e) => setText(e.target.value.replace(/\D/g, ""))}
              onKeyDown={onKeyDown}
              onBlur={() => text && String(fileNumber ?? "") !== text && load(text)}
            />
            <button type="button" className={styles.pick} aria-label="Look up File Number" onClick={() => setLookupOpen(true)}>
              ▼
            </button>
          </div>
        </div>
        <CompileHeader file={file} />
        {file ? <SelectionFileSummary file={file} /> : null}
      </div>
      <FileNumberLookup
        open={lookupOpen}
        onClose={() => setLookupOpen(false)}
        onConfirm={(n) => {
          setLookupOpen(false);
          setText(String(n));
          load(String(n));
        }}
      />
      <ErrorDialog
        open={notFound && !dismissed}
        onClose={() => {
          setDismissed(true);
          setText("");
          router.push(compileHref(origin));
        }}
        lines={[`File Number ${text} does not exist.`]}
      />
    </CompileScreen>
  );
}
