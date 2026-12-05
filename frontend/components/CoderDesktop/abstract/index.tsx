import type { ReactNode } from "react";
import { Button, ButtonLink } from "@/components/common/Button";
import type { AccountDetail } from "@/lib/coderDesktop";
import type { ViewDef } from "../AccountWorkspace";
import { accountHref, DESKTOP_HOME } from "../CoderDesktopScreen";
import { DEFAULT_VIEW } from "../functionMenu";
import { AbsInquiriesButtons, AbsInquiriesProvider, AbsInquiriesView } from "./AbsInquiriesView";
import { AbstractActions, ChartButtons } from "./AbstractFooter";
import { AbstractSummary } from "./AbstractSummary";
import { CheckAbstractView } from "./CheckAbstractView";
import { EditAbstractView, EditDiagnosesView, EditHcpcsView } from "./EditViews";
import { ProjectsView, SpecialStudiesView } from "./ProjectsView";
import { AbstractSession, type Section } from "./session";

type AbstractView =
  | "summary"
  | "edit-abstract"
  | "edit-diagnoses"
  | "edit-hcpcs"
  | "check-abstract"
  | "projects"
  | "special-studies"
  | "abs-inquiries";

function session(id: string, sections: Section[]) {
  return function wrap(account: AccountDetail, screen: ReactNode) {
    return (
      <AbstractSession key={id} account={account} sections={sections}>
        {screen}
      </AbstractSession>
    );
  };
}

const back = (a: AccountDetail) => <ButtonLink href={accountHref(a.account_number, DEFAULT_VIEW)}>Back</ButtonLink>;

/** The coder desktop's abstract sub-screens (view + bottom bar), merged into AccountWorkspace's VIEWS. */
export const ABSTRACT_VIEWS: Record<AbstractView, ViewDef> = {
  summary: {
    render: (a) => <AbstractSummary account={a} />,
    footer: () => ({ end: <ButtonLink href={DESKTOP_HOME}>Cancel</ButtonLink> }),
  },
  "edit-diagnoses": {
    render: () => <EditDiagnosesView />,
    footer: () => ({ start: <Button disabled>View Codes</Button>, center: <ChartButtons />, end: <AbstractActions /> }),
    wrap: session("edit-diagnoses", ["diagnoses"]),
  },
  "edit-hcpcs": {
    render: () => <EditHcpcsView />,
    footer: () => ({
      center: (
        <ChartButtons>
          <Button disabled>Display Other Vendor Codes</Button>
          <Button disabled>Display All Charge Codes</Button>
          <Button disabled>Edit Provider Data</Button>
        </ChartButtons>
      ),
      end: <AbstractActions />,
    }),
    wrap: session("edit-hcpcs", ["hcpcs"]),
  },
  "edit-abstract": {
    render: () => <EditAbstractView />,
    footer: () => ({ start: <Button disabled>View Codes</Button>, end: <AbstractActions next /> }),
    wrap: session("edit-abstract", ["diagnoses", "hcpcs", "providers"]),
  },
  "check-abstract": {
    render: (a) => <CheckAbstractView account={a} />,
    footer: (a) => ({
      center: <Button disabled>Print</Button>,
      end: (
        <>
          <ButtonLink href={accountHref(a.account_number, DEFAULT_VIEW)}>Cancel</ButtonLink>
          <Button disabled>Save</Button>
        </>
      ),
    }),
  },
  projects: {
    render: () => <ProjectsView />,
    footer: () => ({ center: <Button disabled>Document</Button>, end: <AbstractActions /> }),
    wrap: session("projects", ["projects"]),
  },
  "special-studies": {
    render: () => <SpecialStudiesView />,
    footer: () => ({ end: <AbstractActions /> }),
    wrap: session("special-studies", ["special_studies"]),
  },
  "abs-inquiries": {
    render: (a) => <AbsInquiriesView account={a} />,
    footer: (a) => ({ center: <AbsInquiriesButtons />, end: back(a) }),
    wrap: (a, screen) => (
      <AbsInquiriesProvider key="abs-inquiries" account={a}>
        {screen}
      </AbsInquiriesProvider>
    ),
  },
};

