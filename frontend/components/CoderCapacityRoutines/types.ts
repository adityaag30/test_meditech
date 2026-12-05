/** Mirrors backend/app/schemas/coder_capacity.py (Recalculate Capacity). */

export interface RecalculationRequest {
  begin_date: string;
  end_date: string;
  coders: string[];
}

export interface CapacityRecalculation {
  id: number;
  coder: string;
  coder_name: string;
  begin_date: string;
  end_date: string;
  days: number;
  total_capacity: number;
  override_days: number;
  run_at: string;
  run_by: string;
}

export interface CapacityRecalculationPage {
  items: CapacityRecalculation[];
  next_cursor: string | null;
}
