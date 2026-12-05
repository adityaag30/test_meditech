/** Mirrors backend/app/schemas/conversion.py. */

export type RunStatus = "Saved" | "Loaded" | "Initialized";
export type ErrorLogging = "Standard" | "Detailed" | "None";
export type InitializeMode = "all_databases" | "single_volume" | "all_volumes";

export interface ConversionRunRow {
  volume: number;
  description: string;
  active: boolean;
  start_time: string | null;
  end_time: string | null;
  accounts_read: number | null;
  records_read: number | null;
  status: RunStatus;
}

export interface ConversionRunPage {
  items: ConversionRunRow[];
  next_cursor: string | null;
}

export interface ConversionRunFields {
  active: boolean;
  description: string;
  file_path: string;
  file_name: string;
  file_header: string;
  file_creation_date: string | null;
  accounts_in_file: number | null;
  save_as_external_file: boolean | null;
  comment: string;
  pre_load_errors_only: boolean | null;
  disable_mutexes: boolean;
  process_errors_as_warnings: boolean | null;
  error_logging: ErrorLogging;
  suppress_error_logging: boolean;
  load_client: string;
  allow_multi_processing: boolean | null;
  multi_process_max_jobs: number | null;
  multi_process_group: string;
}

export interface ConversionRunCreate extends ConversionRunFields {
  volume: number | null;
}

export interface ConversionRunDetail extends ConversionRunFields {
  volume: number;
  start_time: string | null;
  end_time: string | null;
  accounts_read: number | null;
  records_read: number | null;
  abs_objects: number | null;
  error_count: number;
  discrepancy_count: number;
  status: RunStatus;
  initialized_at: string | null;
  initialized_by: string | null;
  created_by: string;
  created_at: string;
}

export interface NextVolume {
  volume: number;
}

export interface InitializeRequest {
  mode: InitializeMode;
  volume: number | null;
  disable_mutexes: boolean;
}

export const conversionKeys = {
  runs: (cursor: string | null) => `/api/abs-conversion/runs?limit=50${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`,
  volumes: (search: string, cursor: string | null) => {
    const q = new URLSearchParams({ limit: "20" });
    if (search) q.set("search", search);
    if (cursor) q.set("cursor", cursor);
    return `/api/abs-conversion/volumes?${q.toString()}`;
  },
  run: (volume: number) => `/api/abs-conversion/runs/${volume}`,
  nextVolume: () => "/api/abs-conversion/next-volume",
  createRun: () => "/api/abs-conversion/runs",
  initialize: () => "/api/abs-conversion/initializations",
};
