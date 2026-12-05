import type { Metadata, Viewport } from "next";
import { getDateOverrideScript } from "@/lib/dateOverride";
import "@/styles/tokens.css";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "MEDITECH",
    template: "%s - MEDITECH",
  },
  description: "MEDITECH Expanse health information management and abstracting.",
  applicationName: "MEDITECH",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#231f20",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const dateScript = getDateOverrideScript();

  return (
    <html lang="en">
      <head>
        {dateScript ? (
          <script dangerouslySetInnerHTML={{ __html: dateScript }} />
        ) : null}
      </head>
      <body>{children}</body>
    </html>
  );
}
