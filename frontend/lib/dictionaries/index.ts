/** Registry of dictionary screen definitions, keyed by URL slug. */
import { patientClass, patientListFormat, productLine, productLineRule, program, project } from "./abstracting-setup";
import { check, claimDataSet } from "./check";
import { access } from "./access";
import {
  customOutput,
  readmission,
  referralSource,
  specialStudy,
  submissionSchedule,
  userPreferences,
  worklist,
  worklistGroup,
} from "./desktop-setup";
import { coderCapacity } from "./coder-capacity";
import { absForm, apgarScore, codeEdit, colorScheme, fileFormat, holdReason } from "./customer";
import { fieldMap, fieldMapLookups, fieldMapType } from "./field-map";
import { drgCostWeightLos, drgReimbursementRate, grouper, grouperVersion, lookupOnly, nonCmsDrg } from "./drg";
import { diagnosisSource, icdDiagnosisClassification, icdProcedure, majorDiagnosticCategory } from "./him-code-sets";
import { icdDiagnosis } from "./icd-diagnosis";
import { apc, apcVersion, apg, apgMdc, ascGroup, hcpcsCpt, hcpcsCptModifier, hcpcsCptVersion } from "./outpatient";
import { hcc, hccRxhccVersion, icdHccMapping, msaCbsa, rxhcc } from "./risk-adjustment";
import type { DictionaryDefinition, LookupDef } from "./types";

const DEFINITIONS: Record<string, DictionaryDefinition> = Object.fromEntries(
  [
    icdDiagnosis,
    icdProcedure,
    majorDiagnosticCategory,
    icdDiagnosisClassification,
    diagnosisSource,
    codeEdit,
    apgarScore,
    fileFormat,
    holdReason,
    access,
    coderCapacity,
    fieldMapType,
    fieldMap,
    colorScheme,
    absForm,
    check,
    claimDataSet,
    drgCostWeightLos,
    drgReimbursementRate,
    nonCmsDrg,
    grouper,
    grouperVersion,
    hcpcsCpt,
    hcpcsCptModifier,
    hcpcsCptVersion,
    apc,
    apcVersion,
    apg,
    apgMdc,
    ascGroup,
    hccRxhccVersion,
    hcc,
    rxhcc,
    icdHccMapping,
    msaCbsa,
    patientClass,
    patientListFormat,
    productLine,
    productLineRule,
    program,
    project,
    readmission,
    referralSource,
    specialStudy,
    submissionSchedule,
    userPreferences,
    worklistGroup,
    worklist,
    customOutput,
  ].map((d) => [d.slug, d]),
);

export function getDefinition(slug: string): DictionaryDefinition | undefined {
  return DEFINITIONS[slug];
}

/** Lookup layout of a dictionary: its screen's, or a lookup-only one (e.g. ABS Financial Class). */
export function getLookup(slug: string): LookupDef | undefined {
  return DEFINITIONS[slug]?.lookup ?? lookupOnly[slug] ?? fieldMapLookups[slug];
}

/** Definition of a slug the route has already validated with `getDefinition`. */
export function requireDefinition(slug: string): DictionaryDefinition {
  const def = DEFINITIONS[slug];
  if (!def) throw new Error(`No screen definition for dictionary ${slug}`);
  return def;
}

export type { DictionaryDefinition } from "./types";
