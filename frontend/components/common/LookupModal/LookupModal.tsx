"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import useSWR from "swr";
import { ActionPanel, type ActionItem } from "@/components/ActionPanel";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { fetcher } from "@/lib/fetcher";
import styles from "./LookupModal.module.css";

export type LookupSort =
  | "identifier"
  | "mnemonic"
  | "name"
  | "any_word"
  | "component"
  | "category"
  | "phone"
  | "account_num"
  | "med_rec_num"
  | "emr_num"
  | "soc_sec_num"
  | "soundex"
  | "birthdate"
  | "email"
  | "csid"
  | "accessed"
  | "policy_num";
export type LookupStatus = "active" | "inactive" | "both";

export interface LookupQuery {
  search: string;
  sort: LookupSort;
  status: LookupStatus;
  /** Opaque cursor of the page to load; null for the first page. */
  cursor: string | null;
  /** Selected value of each `filterGroups` group, keyed by group id. */
  filters: Record<string, string>;
}

/** An extra group of filter keys in the side panel (e.g. HCPCS level). */
export interface LookupFilterGroup {
  id: string;
  options: Array<{ value: string; label: string }>;
  default: string;
}

/** Response shape every lookup endpoint returns (keyset-paginated). */
export interface LookupPage<T> {
  items: T[];
  next_cursor: string | null;
}

export interface LookupColumn<T> {
  key: keyof T & string;
  label: string;
  /** CSS grid track, e.g. "minmax(0, 2fr)" or "120px". Defaults to 1fr. */
  width?: string;
}

export interface LookupModalProps<T, R = T> {
  open: boolean;
  title: string;
  onClose: () => void;
  /** Builds the SWR key (an /api URL) from the query; return null to fetch nothing. */
  buildKey: (query: LookupQuery) => string | null;
  /** Maps each API item to a display row (e.g. booleans to "Yes"/"No"). */
  transform?: (item: R) => T;
  /** Result columns; a function when the product orders them by the sort key (e.g. Name first under Name). */
  columns: LookupColumn<T>[] | ((sort: LookupSort) => LookupColumn<T>[]);
  getId: (row: T) => string;
  /** Called with the chosen row(s) when OK is pressed (or a row double-clicked in single mode). */
  onConfirm: (rows: T[]) => void;
  multiple?: boolean;
  sortOptions?: LookupSort[];
  /** Captions replacing the standard sort-key names. */
  sortLabels?: Partial<Record<LookupSort, string>>;
  defaultSort?: LookupSort;
  /** Sort keys shown but not offered (drawn disabled). */
  unavailableSorts?: LookupSort[];
  /** Shows the Active / Inactive / Both filter keys. */
  statusFilter?: boolean;
  defaultStatus?: LookupStatus;
  /** Caption of the multi-select "Selected Items" key ("Selected" in some lookups). */
  selectedItemsLabel?: string;
  /** Filter key groups shown between the sort keys and the Active filter. */
  filterGroups?: LookupFilterGroup[];
  /** Captions drawn greyed out after the sort keys (filters the lookup does not offer). */
  disabledOptions?: string[];
  /** Rows drawn with greyed text (still selectable), e.g. ICD category codes. */
  rowDimmed?: (row: T) => boolean;
  /** Start each row with the round entry-information icon (decorative). */
  rowIcon?: boolean;
  showUnselectAll?: boolean;
  initialSearch?: string;
  initialSelected?: T[];
  width?: number;
  height?: number;
  /** Caption of the search field ("Search For" in the Problem Lookup); a function when it follows the sort key. */
  searchLabel?: string | ((sort: LookupSort) => string);
  /** No side panel of sort / filter keys. */
  hidePanel?: boolean;
  /** No Search field: the lookup only lists its rows (GEMs Grouper Versions). */
  hideSearch?: boolean;
  /** Footer buttons before Prior / Next that are offered greyed ("View Hierarchy"). */
  inactiveButtons?: string[];
  /** Footer buttons after Next ("Filter", "Remove Filter", "More Detail"); a function receives the highlighted row. */
  extraButtons?: ReactNode | ((row: T | undefined) => ReactNode);
  /** Draws the filter key groups above the sort keys (Person Lookup "All / Provider"). */
  filterGroupsFirst?: boolean;
  /** Detail grid under the result list for the highlighted row (Account / Person Lookup). */
  detail?: (row: T | undefined) => ReactNode;
  /**
   * No OK button: a row is chosen by double-click or Enter. Defaults to true for single-select
   * lookups (their footer shows Cancel only) and false for multi-select ones.
   */
  hideOk?: boolean;
  /** Text in the green strip under the title ("Types: Department, Inpatient, Outpatient"). */
  stripText?: string;
  /** No Cancel button (the title-bar close still dismisses the lookup). */
  hideCancel?: boolean;
  /** Replaces the search / result body and footer (a row's More Detail view); the side panel keys go inactive. */
  subview?: LookupSubview;
}

export interface LookupSubview {
  body: ReactNode;
  footerCenter?: ReactNode;
  footerEnd?: ReactNode;
}

const SORT_LABELS: Record<LookupSort, string> = {
  identifier: "Identifier",
  mnemonic: "Mnemonic",
  name: "Name",
  any_word: "Any Word",
  component: "Component",
  category: "Category",
  phone: "Phone",
  account_num: "Account Num",
  med_rec_num: "Med Rec Num",
  emr_num: "EMR Num",
  soc_sec_num: "Soc Sec Num",
  soundex: "Soundex Name",
  birthdate: "Birthdate",
  email: "Email",
  csid: "CSID",
  accessed: "Accessed",
  policy_num: "Policy Num",
};

const STATUS_LABELS: Record<LookupStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  both: "Both",
};

/** Search dialog shared by every "… Lookup": search field, result list, sort / filter keys. */
export function LookupModal<T, R = T>({
  open,
  title,
  onClose,
  buildKey,
  transform,
  columns: columnsProp,
  getId,
  onConfirm,
  multiple = false,
  sortOptions = ["identifier", "mnemonic", "name"],
  sortLabels,
  defaultSort = "name",
  unavailableSorts = [],
  statusFilter = false,
  defaultStatus = "active",
  selectedItemsLabel = "Selected Items",
  filterGroups = [],
  disabledOptions = [],
  rowIcon = false,
  rowDimmed,
  showUnselectAll = true,
  initialSearch = "",
  initialSelected = [],
  width = 980,
  height = 736,
  searchLabel = "Search",
  hidePanel = false,
  hideSearch = false,
  inactiveButtons = [],
  extraButtons,
  filterGroupsFirst = false,
  detail,
  hideOk: hideOkProp,
  stripText,
  hideCancel = false,
  subview,
}: LookupModalProps<T, R>) {
  const hideOk = hideOkProp ?? !multiple;
  const searchId = useId();
  const listId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState(initialSearch);
  const [debounced, setDebounced] = useState(initialSearch);
  const [sort, setSort] = useState<LookupSort>(defaultSort);
  const [status, setStatus] = useState<LookupStatus>(defaultStatus);
  const [filters, setFilters] = useState<Record<string, string>>(() =>
    Object.fromEntries(filterGroups.map((g) => [g.id, g.default])),
  );
  const filterKey = JSON.stringify(filters);
  const columns = typeof columnsProp === "function" ? columnsProp(sort) : columnsProp;
  const [cursors, setCursors] = useState<Array<string | null>>([null]);
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<Map<string, T>>(() => new Map(initialSelected.map((r) => [getId(r), r])));
  const [showSelected, setShowSelected] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(search), 250);
    return () => window.clearTimeout(id);
  }, [search]);

  useEffect(() => {
    setCursors([null]);
    setActive(0);
  }, [debounced, sort, status, filterKey]);

  const cursor = cursors[cursors.length - 1];
  const key = open ? buildKey({ search: debounced.trim(), sort, status, cursor, filters }) : null;
  const { data, error } = useSWR<LookupPage<R> | undefined>(key, fetcher<LookupPage<R>>, {
    keepPreviousData: true,
  });

  const rows = useMemo<T[]>(() => {
    if (showSelected) return Array.from(selected.values());
    const items = key ? (data?.items ?? []) : [];
    return transform ? items.map(transform) : (items as unknown as T[]);
  }, [showSelected, selected, data, transform, key]);

  const toggle = (row: T) => {
    setSelected((prev) => {
      const next = new Map(prev);
      const id = getId(row);
      if (next.has(id)) next.delete(id);
      else next.set(id, row);
      return next;
    });
  };

  const confirm = (rowOverride?: T) => {
    if (multiple) {
      onConfirm(Array.from(selected.values()));
    } else {
      const row = rowOverride ?? rows[active];
      if (!row) return;
      onConfirm([row]);
    }
  };

  const rowFromEvent = (e: MouseEvent<HTMLElement>): number | null => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-index]");
    return el ? Number(el.dataset.index) : null;
  };

  const onListClick = (e: MouseEvent<HTMLDivElement>) => {
    const idx = rowFromEvent(e);
    if (idx === null) return;
    setActive(idx);
    if (multiple && rows[idx]) toggle(rows[idx]);
  };

  const onListDoubleClick = (e: MouseEvent<HTMLDivElement>) => {
    const idx = rowFromEvent(e);
    if (idx !== null && !multiple && rows[idx]) confirm(rows[idx]);
  };

  const onListKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!rows.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(rows.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(rows.length - 1);
    } else if (e.key === " " && multiple) {
      e.preventDefault();
      if (rows[active]) toggle(rows[active]);
    } else if (e.key === "Enter") {
      e.preventDefault();
      confirm();
    }
  };

  const pageIds = rows.map(getId);
  const allOnPageSelected = pageIds.length > 0 && pageIds.every((id) => selected.has(id));
  const toggleAllOnPage = () => {
    setSelected((prev) => {
      const next = new Map(prev);
      if (allOnPageSelected) pageIds.forEach((id) => next.delete(id));
      else rows.forEach((r) => next.set(getId(r), r));
      return next;
    });
  };

  // Choosing a key hands the cursor back to the search field, ready for the next value.
  const refocusSearch = () => window.requestAnimationFrame(() => searchRef.current?.focus());

  const filterItems: ActionItem[] = filterGroups.flatMap((g) =>
    g.options.map((o, i) => ({
      id: `filter-${g.id}-${o.value}`,
      label: o.label,
      selected: filters[g.id] === o.value,
      onSelect: () => {
        setFilters((f) => ({ ...f, [g.id]: o.value }));
        refocusSearch();
      },
      groupStart: i === 0 && !filterGroupsFirst,
    })),
  );
  const allPanelItems: ActionItem[] = [
    ...(filterGroupsFirst ? filterItems : []),
    ...sortOptions.map((s, i) => ({
      id: `sort-${s}`,
      label: sortLabels?.[s] ?? SORT_LABELS[s],
      selected: sort === s,
      disabled: unavailableSorts.includes(s),
      onSelect: () => {
        setSort(s);
        refocusSearch();
      },
      groupStart: filterGroupsFirst && i === 0 && filterItems.length > 0,
    })),
    ...disabledOptions.map((label, i) => ({
      id: `unavailable-${i}`,
      label,
      disabled: true,
      onSelect: () => undefined,
      groupStart: i === 0,
    })),
    ...(filterGroupsFirst ? [] : filterItems),
    ...(statusFilter
      ? (["active", "inactive", "both"] as LookupStatus[]).map((s, i) => ({
          id: `status-${s}`,
          label: STATUS_LABELS[s],
          selected: status === s,
          onSelect: () => {
            setStatus(s);
            refocusSearch();
          },
          groupStart: i === 0,
        }))
      : []),
    ...(multiple
      ? [
          {
            id: "selected-items",
            label: selectedItemsLabel,
            selected: showSelected,
            onSelect: () => {
              setShowSelected((v) => !v);
              setActive(0);
            },
            groupStart: true,
          },
          ...(showUnselectAll
            ? [
                {
                  id: "unselect-all",
                  label: "Unselect All",
                  disabled: selected.size === 0,
                  onSelect: () => setSelected(new Map()),
                  groupStart: true,
                },
              ]
            : []),
        ]
      : []),
  ];

  const panelItems = subview ? allPanelItems.map((item) => ({ ...item, disabled: true })) : allPanelItems;
  const extra =
    typeof extraButtons === "function" ? extraButtons(showSelected ? undefined : rows[active]) : extraButtons;

  const template = [
    multiple ? "22px" : null,
    rowIcon ? "18px" : null,
    // A fixed width is the column's least width: a longer value widens it rather than being cut.
    ...columns.map((c) =>
      c.width && /^\d+px$/.test(c.width) ? `minmax(${c.width}, max-content)` : (c.width ?? "minmax(0, 1fr)"),
    ),
  ]
    .filter(Boolean)
    .join(" ");
  const gridStyle = { "--lookup-cols": template } as CSSProperties;
  const activeRowId = rows[active] ? `${listId}-opt-${active}` : undefined;
  // The product replaces the result grid with this line when nothing matches.
  const noMatches = !showSelected && !error && Boolean(key && data) && rows.length === 0;
  const canPrior = !showSelected && cursors.length > 1;
  const canNext = !showSelected && Boolean(data?.next_cursor);

  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      width={width}
      height={height}
      headerStrip
      headerStripText={stripText}
      initialFocusRef={hideSearch ? undefined : searchRef}
      panel={hidePanel ? undefined : <ActionPanel items={panelItems} label={`${title} options`} align="center" />}
      footerCenter={
        subview ? (
          subview.footerCenter
        ) : (
          <>
            {inactiveButtons.map((label) => (
              <Button key={label} disabled>
                {label}
              </Button>
            ))}
            <Button disabled={!canPrior} onClick={() => setCursors((c) => c.slice(0, -1))}>
              Prior
            </Button>
            <Button
              disabled={!canNext}
              onClick={() => data?.next_cursor && setCursors((c) => [...c, data.next_cursor])}
            >
              Next
            </Button>
            {extra}
          </>
        )
      }
      footerEnd={
        subview ? (
          subview.footerEnd
        ) : (
          <>
            {hideCancel ? null : <Button onClick={onClose}>Cancel</Button>}
            {hideOk ? null : (
              <Button onClick={() => confirm()} disabled={multiple ? false : !rows[active]}>
                OK
              </Button>
            )}
          </>
        )
      }
    >
      {subview ? subview.body : null}
      <div hidden={Boolean(subview)} className={styles.mainBody}>
        {hideSearch ? null : (
          <div className={styles.search}>
            <label htmlFor={searchId} className={styles.searchLabel}>
              {typeof searchLabel === "function" ? searchLabel(sort) : searchLabel}
            </label>
            <input
              ref={searchRef}
              id={searchId}
              className={styles.searchInput}
              value={search}
              autoComplete="off"
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  setDebounced(search);
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  document.getElementById(listId)?.focus();
                }
              }}
            />
          </div>
        )}

        {noMatches ? (
          <p className={styles.noMatches} role="status">
            No matches found
          </p>
        ) : null}
        <div className={styles.table} style={gridStyle} hidden={noMatches || (!key && !showSelected)}>
          <div className={styles.headerRow}>
            {multiple ? (
              <span className={styles.checkCell}>
                <input
                  type="checkbox"
                  aria-label="Select all items on this page"
                  checked={allOnPageSelected}
                  onChange={toggleAllOnPage}
                />
              </span>
            ) : null}
            {rowIcon ? <span className={styles.headerCell} aria-hidden="true" /> : null}
            {columns.map((c) => (
              <span key={c.key} className={styles.headerCell}>
                {c.label}
              </span>
            ))}
          </div>
          <div
            id={listId}
            role="listbox"
            tabIndex={0}
            aria-label={`${title} results`}
            aria-multiselectable={multiple || undefined}
            aria-activedescendant={activeRowId}
            className={styles.list}
            onClick={onListClick}
            onDoubleClick={onListDoubleClick}
            onKeyDown={onListKeyDown}
          >
            {rows.map((row, i) => {
              const id = getId(row);
              const isSelected = multiple ? selected.has(id) : i === active;
              return (
                <div
                  key={id}
                  id={`${listId}-opt-${i}`}
                  role="option"
                  aria-selected={isSelected}
                  data-index={i}
                  className={[styles.row, i === active ? styles.activeRow : "", rowDimmed?.(row) ? styles.dimRow : ""]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {multiple ? (
                    <span className={styles.checkCell} aria-hidden="true">
                      <span className={[styles.fakeCheck, selected.has(id) ? styles.checked : ""].join(" ")} />
                    </span>
                  ) : null}
                  {rowIcon ? (
                    <span className={styles.iconCell} aria-hidden="true">
                      <span className={styles.infoIcon}>i</span>
                    </span>
                  ) : null}
                  {columns.map((c) => (
                    <span key={c.key} className={styles.cell}>
                      {String(row[c.key] ?? "")}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
        {detail && !noMatches ? detail(showSelected ? undefined : rows[active]) : null}
        <p className={styles.status} aria-live="polite">
          {error ? "The lookup could not be loaded." : ""}
        </p>
      </div>
    </Modal>
  );
}
