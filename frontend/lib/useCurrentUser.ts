"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { dictionaryKeys, type StaffUser } from "@/lib/dictionaries/api";

/** The signed-on user (User tile initials, report "run by"). */
export function useCurrentUser(): StaffUser | undefined {
  const { data } = useSWR<StaffUser | undefined>(dictionaryKeys.me(), fetcher<StaffUser>);
  return data;
}
