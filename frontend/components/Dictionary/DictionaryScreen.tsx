"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import { Button, ButtonLink } from "@/components/common/Button";
import { PersonLookup } from "@/components/common/PersonLookup";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { Tabs } from "@/components/common/Tabs";
import { useToast } from "@/components/common/Toast";
import { requireDefinition } from "@/lib/dictionaries";
import { editableFields } from "@/lib/dictionaries/common";
import { dictionaryKeys, dictionaryRoutes, type AttributeValue, type EntryDetail } from "@/lib/dictionaries/api";
import { fieldValue } from "@/lib/dictionaries/format";
import { FetchError, fetcher, mutationFetcher, putFetcher } from "@/lib/fetcher";
import { CapacityOverride } from "./CapacityOverride";
import { CapacityWeekly } from "./CapacityWeekly";
import { TabForm } from "./TabForm";
import { DictionaryChrome } from "./DictionaryChrome";
import { EntryLookup } from "./EntryLookup";
import { filledRows } from "./GridEditor";
import { errorLines } from "./errors";
import { VersionLookup } from "./VersionLookup";
import { DatedValues } from "./DatedValues";
import { ListTab } from "./ListTab";
import { RecordForm } from "./RecordForm";
import { RecordGrid } from "./RecordGrid";
import { RichTextTab } from "./RichTextTab";
import { useDictionary } from "./useDictionary";
import styles from "./Dictionary.module.css";

export interface DictionaryScreenProps {
  slug: string;
  /** Entry shown; omitted for the empty screen. */
  mnemonic?: string;
  version?: string;
  /** Qualifier mnemonic the record is shown for (`?q=`, e.g. ABS financial class). */
  qualifier?: string;
  mode: "view" | "edit";
}

/** Any dictionary's View / Edit screen, empty or with a record loaded. */
export function DictionaryScreen({
  slug,
  mnemonic,
  version: requested,
  qualifier: requestedQualifier,
  mode,
}: DictionaryScreenProps) {
  const def = requireDefinition(slug);
  const router = useRouter();
  const toast = useToast();
  const { mutate } = useSWRConfig();
  const { info, version, versionInfo, versions } = useDictionary(slug, requested ?? null);
  const ready = Boolean(info && (!info.versioned || version));
  const entryKey = mnemonic && ready ? dictionaryKeys.entry(slug, mnemonic, version) : null;
  const { data: entry, error: entryError } = useSWR<EntryDetail | undefined>(entryKey, fetcher<EntryDetail>);
  const { trigger: save, isMutating: saving } = useSWRMutation(entryKey, putFetcher<EntryDetail>);

  const editing = mode === "edit" && Boolean(info?.editable);
  const [tab, setTab] = useState(def.tabs[0]?.id ?? "main");
  const [lookup, setLookup] = useState<"version" | "entry" | "qualifier" | null>(null);
  const [dialog, setDialog] = useState<string[] | null>(null);
  // Yes / No question and what Yes does ("New Coder?", "Changes will not be saved.").
  const [question, setQuestion] = useState<{ lines: string[]; onYes: () => void } | null>(null);
  // Save step of a section that persists through its own endpoint (coder capacity overrides).
  const [sectionSave, setSectionSave] = useState<(() => Promise<void>) | null>(null);
  const registerSectionSave = useCallback((fn: (() => Promise<void>) | null) => setSectionSave(() => fn), []);
  const [versionText, setVersionText] = useState("");
  const [keyText, setKeyText] = useState("");
  const [draft, setDraft] = useState<Record<string, AttributeValue>>({});
  const versionRef = useRef<HTMLInputElement>(null);
  const keyRef = useRef<HTMLInputElement>(null);
  const qualifierRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const qualifierDef = def.qualifier;
  const [qualifierCode, setQualifierCode] = useState<string | null>(requestedQualifier ?? null);
  const [qualifierText, setQualifierText] = useState("");
  const { data: qualifierEntry } = useSWR<EntryDetail | undefined>(
    qualifierDef && qualifierCode ? dictionaryKeys.entry(qualifierDef.dictionary, qualifierCode, null) : null,
    fetcher<EntryDetail>,
  );
  const qualifier = qualifierEntry ? { mnemonic: qualifierEntry.mnemonic, name: qualifierEntry.name } : null;
  useEffect(() => setQualifierCode(requestedQualifier ?? null), [requestedQualifier]);
  useEffect(() => setQualifierText(qualifierEntry?.name ?? ""), [qualifierEntry]);

  // The Version field opens empty until a version is picked (`?version=`).
  const versionChosen = Boolean(requested);
  useEffect(() => setVersionText(versionChosen ? (versionInfo?.name ?? "") : ""), [versionInfo, versionChosen]);
  useEffect(() => {
    if (!entry) return;
    const next: Record<string, AttributeValue> = {};
    editableFields(def).forEach((f) => (next[f.key] = fieldValue(entry, f.key) ?? null));
    setDraft(next);
  }, [entry, def]);
  useEffect(() => {
    if (entryError) setDialog(errorLines(entryError));
  }, [entryError]);
  // The product opens on the first empty field, highlighted green.
  useEffect(() => {
    if (mnemonic || !info) return;
    const firstEmpty =
      info.versioned && !requested ? versionRef : qualifierDef && !requestedQualifier ? qualifierRef : keyRef;
    firstEmpty.current?.focus();
  }, [info, mnemonic, requested, qualifierDef, requestedQualifier]);
  useEffect(() => {
    if (entry && def.datedValues) dateRef.current?.focus();
  }, [entry, def.datedValues]);

  const screenRoute = () =>
    dictionaryRoutes.screen(slug, {
      version: info?.versioned ? version : null,
      mode: editing ? "edit" : undefined,
    });
  const openEntry = (m: string, q: string | null = qualifierCode) =>
    router.push(dictionaryRoutes.entry(slug, m, { version, q, mode: editing ? "edit" : undefined }));

  const pickQualifier = (code: string) => {
    if (entry) openEntry(entry.mnemonic, code);
    else {
      setQualifierCode(code);
      keyRef.current?.focus();
    }
  };
  const submitQualifier = async () => {
    if (!qualifierDef) return;
    const value = qualifierText.trim();
    if (!value) return;
    try {
      const found = await fetcher<EntryDetail>(dictionaryKeys.entry(qualifierDef.dictionary, value, null));
      if (found) pickQualifier(found.mnemonic);
    } catch (err) {
      setDialog(errorLines(err));
    }
  };

  const submitVersion = () => {
    const text = versionText
      .trim()
      .toUpperCase()
      .replace(/^VERSION\s+/, "");
    const match = versions.find((v) => v.mnemonic.toUpperCase() === text);
    if (match)
      router.replace(
        dictionaryRoutes.screen(slug, {
          version: match.mnemonic,
          mode: editing ? "edit" : undefined,
        }),
      );
    else setDialog([`${versionText.trim() || "Version"} is not a valid version.`]);
  };

  const createPersonEntry = async (value: string) => {
    setQuestion(null);
    try {
      const created = await mutationFetcher<EntryDetail>(dictionaryKeys.newCoder(), {
        arg: { coder: value },
      });
      if (created) openEntry(created.mnemonic);
    } catch (err) {
      setDialog(errorLines(err));
    }
  };

  const submitKey = async (typed?: string) => {
    const value = (typed ?? keyText).trim();
    if (!value) return;
    try {
      await fetcher<EntryDetail>(dictionaryKeys.entry(slug, value, version));
      openEntry(value);
    } catch (err) {
      // A person with no record yet is offered as a new one (ABS Coder Capacity "New Coder?").
      const newPrompt = def.personKey?.newPrompt;
      if (newPrompt && editing && err instanceof FetchError && err.status === 404)
        setQuestion({ lines: [newPrompt], onYes: () => void createPersonEntry(value) });
      else setDialog(errorLines(err));
    }
  };

  const onSave = async () => {
    if (!entry) return;
    const attributes: Record<string, AttributeValue> = {};
    const body: Record<string, unknown> = {};
    const gridAttributes = new Set((def.grids ?? []).filter((g) => g.editable).map((g) => g.attribute));
    editableFields(def).forEach((f) => {
      if (!f.editable) return;
      const value = gridAttributes.has(f.key) ? filledRows(draft[f.key]) : draft[f.key];
      if (f.key === "active") body.active = value === true;
      else if (f.key === "name") body.name = typeof value === "string" ? value : entry.name;
      else attributes[f.key] = value ?? null;
    });
    if (Object.keys(attributes).length) body.attributes = attributes;
    try {
      await save(body);
      if (sectionSave) await sectionSave();
      const entryPrefix = `${dictionaryKeys.entryBase(slug)}/${encodeURIComponent(entry.mnemonic)}`;
      await mutate(
        (key) =>
          typeof key === "string" &&
          (key.startsWith(entryPrefix) || key.startsWith(`${dictionaryKeys.entryBase(slug)}?`)),
      );
      toast.show(`${entry.mnemonic} saved.`);
      router.push(
        dictionaryRoutes.screen(slug, {
          version: info?.versioned ? version : null,
          mode: "edit",
        }),
      );
    } catch (err) {
      setDialog(errorLines(err));
    }
  };

  const tabs = def.tabs.filter((t) => !(t.emptyOnly && entry));
  const currentTab = tabs.find((t) => t.id === tab) ?? tabs[0];
  const dirty =
    Boolean(entry && editing) &&
    (Boolean(sectionSave) ||
      editableFields(def).some(
        (f) =>
          f.editable &&
          entry &&
          JSON.stringify(draft[f.key] ?? null) !== JSON.stringify(fieldValue(entry, f.key) ?? null),
      ));
  const confirmExit = (to: string) =>
    setQuestion({
      lines: ["Changes will not be saved.", "Exit anyway?"],
      onYes: () => {
        setQuestion(null);
        router.push(to);
      },
    });
  const values = {
    entry,
    editing,
    draft,
    onDraftChange: (key: string, value: AttributeValue) => setDraft((d) => ({ ...d, [key]: value })),
  };
  // On a text section the product moves the section buttons into the footer, beside History.
  const footerTabs = Boolean(currentTab.richText && entry);
  const lookupTitle = info ? `${info.lookup_title}${info.versioned && version ? ` - ${version}` : ""}` : "";

  const body = (
    <>
      {currentTab.richText ? (
        <RichTextTab
          label={currentTab.label}
          value={String(
            (currentTab.richText.editable && editing ? draft : entry?.attributes)?.[currentTab.richText.attribute] ??
              "",
          )}
          editable={Boolean(currentTab.richText.editable && editing && entry)}
          onChange={(html) => setDraft((d) => ({ ...d, [currentTab.richText?.attribute ?? ""]: html }))}
        />
      ) : currentTab.form || currentTab.subTabs ? (
        <TabForm key={currentTab.id} tab={currentTab} {...values} />
      ) : currentTab.capacity === "override" ? (
        <CapacityOverride entry={entry} editing={editing} registerSave={registerSectionSave} />
      ) : currentTab.grid ? (
        <div className={styles.gridTab}>
          <RecordGrid grid={currentTab.grid} value={entry?.attributes[currentTab.grid.attribute]} />
        </div>
      ) : currentTab.list ? (
        <ListTab entry={entry} attribute={currentTab.list.attribute} header={currentTab.list.header} />
      ) : (
        <RecordForm
          groups={def.groups}
          panels={def.panels}
          grids={def.grids}
          hierarchy={def.hierarchy}
          formWidth={def.formWidth}
          formInset={def.formInset}
          keyBoxWidth={def.keyBoxWidth}
          note={def.note}
          info={info}
          versionInfo={versionChosen || entry ? versionInfo : undefined}
          entry={entry}
          editing={editing}
          draft={draft}
          onDraftChange={(key, value) => setDraft((d) => ({ ...d, [key]: value }))}
          versionText={versionText}
          onVersionTextChange={setVersionText}
          onVersionSubmit={submitVersion}
          onVersionLookup={() => setLookup("version")}
          keyText={keyText}
          onKeyTextChange={setKeyText}
          onKeySubmit={() => void submitKey()}
          onKeyLookup={() => setLookup("entry")}
          versionRef={versionRef}
          keyRef={keyRef}
          layout={{
            versionCodeSet: def.versionCodeSet,
            wideBoxes: def.wideBoxes,
            keyShowsName: def.keyShowsName,
            keyShowsNameValue: def.keyShowsNameValue,
            keyRequired: def.keyRequired,
            versionBoxWidth: def.versionBoxWidth,
            keyInputWidth: def.keyInputWidth,
            versionLabel: def.versionLabel,
          }}
          qualifier={
            qualifierDef
              ? {
                  label: qualifierDef.label,
                  required: qualifierDef.required,
                  text: qualifierText,
                  onTextChange: setQualifierText,
                  onSubmit: submitQualifier,
                  onLookup: () => setLookup("qualifier"),
                  inputRef: qualifierRef,
                  locked: Boolean(entry),
                }
              : undefined
          }
          afterForm={
            currentTab.capacity === "weekly" ? (
              <CapacityWeekly
                entry={entry}
                editing={editing}
                draft={draft.capacities}
                onChange={(rows) => setDraft((d) => ({ ...d, capacities: rows }))}
              />
            ) : null
          }
          afterKey={
            def.datedValues ? (
              <DatedValues
                slug={slug}
                def={def.datedValues}
                version={version}
                entry={entry}
                qualifier={qualifier}
                dateRef={dateRef}
                wide={Boolean(def.wideBoxes)}
              />
            ) : null
          }
        />
      )}
    </>
  );

  return (
    <DictionaryChrome
      def={def}
      info={info}
      mode={editing ? "edit" : "view"}
      version={entry || versionChosen ? version : null}
      entry={entry}
      reportDisabled={Boolean(def.reportNeedsEntry && !entry && !(info?.versioned && versionChosen))}
      onClose={entry && editing ? () => confirmExit("/test") : undefined}
      footer={{
        start:
          qualifierDef?.changeLabel && (entry || !qualifierDef.changeOnRecordOnly) ? (
            <Button onClick={() => setLookup("qualifier")}>{qualifierDef.changeLabel}</Button>
          ) : info?.versioned ? (
            <Button disabled={Boolean(entry) || !versionChosen} onClick={() => setLookup("version")}>
              Change Version
            </Button>
          ) : null,
        center: entry ? (
          <>
            {footerTabs
              ? tabs
                  .filter((t) => t.id !== currentTab.id)
                  .map((t) => (
                    <Button key={t.id} className={styles.footerTab} onClick={() => setTab(t.id)}>
                      {t.label}
                    </Button>
                  ))
              : null}
            <ButtonLink
              href={dictionaryRoutes.history(slug, entry.mnemonic, {
                version: info?.versioned ? version : null,
                mode: editing ? "edit" : undefined,
              })}
            >
              History
            </ButtonLink>
          </>
        ) : (
          <Button disabled>History</Button>
        ),
        end: entry ? (
          <>
            {dirty ? (
              <Button onClick={() => confirmExit(screenRoute())}>Cancel</Button>
            ) : (
              <ButtonLink href={screenRoute()}>Cancel</ButtonLink>
            )}
            {editing ? (
              <Button onClick={onSave} disabled={saving}>
                Save
              </Button>
            ) : null}
          </>
        ) : (
          <Button disabled>Cancel</Button>
        ),
      }}
    >
      <div className={styles.workspace}>
        {def.hideTabStrip || footerTabs ? (
          body
        ) : (
          <Tabs
            tabs={tabs}
            selected={currentTab.id}
            onSelect={setTab}
            columns={def.tabColumns}
            label={`${info?.title ?? def.title} sections`}
          >
            {body}
          </Tabs>
        )}
      </div>

      <VersionLookup
        open={lookup === "version"}
        slug={slug}
        info={info}
        onClose={() => setLookup(null)}
        onConfirm={(m) => {
          setLookup(null);
          router.replace(
            dictionaryRoutes.screen(slug, {
              version: m,
              mode: editing ? "edit" : undefined,
            }),
          );
        }}
      />
      {def.personKey ? (
        <PersonLookup
          open={lookup === "entry"}
          initialSearch={keyText}
          onClose={() => setLookup(null)}
          onConfirm={(person) => {
            setLookup(null);
            setKeyText(person.mnemonic);
            void submitKey(person.mnemonic);
          }}
        />
      ) : null}
      <EntryLookup
        open={lookup === "entry" && !def.personKey}
        slug={slug}
        title={lookupTitle}
        version={version}
        onClose={() => setLookup(null)}
        onConfirm={(rows) => {
          setLookup(null);
          if (rows[0]) openEntry(rows[0].mnemonic);
        }}
      />
      {qualifierDef ? (
        <EntryLookup
          open={lookup === "qualifier"}
          slug={qualifierDef.dictionary}
          title={`${qualifierDef.label} Lookup`}
          version={null}
          onClose={() => setLookup(null)}
          onConfirm={(rows) => {
            setLookup(null);
            if (rows[0]) pickQualifier(rows[0].mnemonic);
          }}
        />
      ) : null}
      <ErrorDialog
        open={question !== null}
        lines={question?.lines ?? []}
        onYes={question?.onYes ?? (() => setQuestion(null))}
        onClose={() => setQuestion(null)}
      />
      <ErrorDialog
        open={dialog !== null}
        lines={dialog ?? []}
        onClose={() => {
          setDialog(null);
          if (entryError) router.replace(screenRoute());
        }}
      />
    </DictionaryChrome>
  );
}
