"use client";

import { LookupModal } from "@/components/common/LookupModal";
import { conversionKeys, type ConversionRunRow } from "./types";

interface VolumeRow {
  id: string;
  volume: string;
  description: string;
}

export interface VolumeLookupProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (volume: number) => void;
}

/** ABS Conversion Volume Lookup: volumes by number (the lookup's only key). */
export function VolumeLookup({ open, onClose, onConfirm }: VolumeLookupProps) {
  return (
    <LookupModal<VolumeRow, ConversionRunRow>
      open={open}
      title="ABS Conversion Volume Lookup"
      onClose={onClose}
      sortOptions={["mnemonic"]}
      sortLabels={{ mnemonic: "Volume" }}
      defaultSort="mnemonic"
      showUnselectAll={false}
      buildKey={({ search, cursor }) => conversionKeys.volumes(search, cursor)}
      transform={(r: ConversionRunRow) => ({ id: String(r.volume), volume: String(r.volume), description: r.description })}
      columns={[
        { key: "volume", label: "Volume", width: "96px" },
        { key: "description", label: "Description", width: "minmax(0, 1fr)" },
      ]}
      getId={(r) => r.id}
      onConfirm={(rows) => {
        if (rows[0]) onConfirm(Number(rows[0].volume));
      }}
    />
  );
}
