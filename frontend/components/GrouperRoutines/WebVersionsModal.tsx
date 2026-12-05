"use client";

import useSWR from "swr";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { fetcher } from "@/lib/fetcher";
import { grouperKeys, type WebVersionList } from "./api";
import styles from "./LoadDrgUpdate.module.css";

export interface WebVersionsModalProps {
  open: boolean;
  onClose: () => void;
  onPick: (mnemonic: string) => void;
}

/** "Grouper Versions Found on WEB": the update versions available for download, newest first. */
export function WebVersionsModal({ open, onClose, onPick }: WebVersionsModalProps) {
  const { data, error } = useSWR<WebVersionList | undefined>(open ? grouperKeys.webVersions() : null, fetcher<WebVersionList>);
  return (
    <Modal
      open={open}
      title="Grouper Versions Found on WEB"
      onClose={onClose}
      width={760}
      height={560}
      footerCenter={
        <>
          <Button disabled>Prior</Button>
          <Button disabled>Next</Button>
        </>
      }
      footerEnd={<Button onClick={onClose}>Cancel</Button>}
    >
      <p className={styles.webTitle}>WEB Grouper Versions</p>
      <ul className={styles.webList} aria-label="WEB Grouper Versions" aria-busy={!data && !error}>
        {(data?.items ?? []).map((v) => (
          <li key={v.mnemonic}>
            <button type="button" className={styles.webItem} onClick={() => onPick(v.mnemonic)}>
              {v.mnemonic}
            </button>
          </li>
        ))}
        {error ? <li className={styles.webEmpty}>Grouper versions could not be loaded.</li> : null}
        {data && data.items.length === 0 ? <li className={styles.webEmpty}>No matches found</li> : null}
      </ul>
    </Modal>
  );
}
