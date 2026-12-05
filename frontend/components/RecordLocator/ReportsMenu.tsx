import { ReportsMenu as ReportsMenuBox, type ReportsMenuItem } from "@/components/common/ReportsMenu";
import { recordLocatorRoutes } from "@/lib/recordLocator";

/** The report screens the menu lists; entries without a screen are offered greyed. */
const REPORTS: ReportsMenuItem[] = [
  { label: "Pending Requests" },
  { label: "Permanent Location" },
  { label: "Record Locator Productivity", href: recordLocatorRoutes.productivityReport },
  { label: "Returned Records" },
  { label: "Signed Out Records", href: recordLocatorRoutes.signedOutReport },
];

/** Reports mode: the centred "Record Locator Reports" menu. */
export function ReportsMenu() {
  return <ReportsMenuBox title="Record Locator Reports" items={REPORTS} />;
}
