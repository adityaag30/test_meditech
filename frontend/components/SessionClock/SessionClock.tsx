"use client";

import { useEffect, useState } from "react";

/** Local MM/DD/YY HH:MM plus the zone abbreviation (e.g. "08/01/26 08:13 EDT"). */
function formatNow(now: Date): string {
  const date = now.toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "2-digit",
  });
  const time = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const zonePart = new Intl.DateTimeFormat("en-US", { timeZoneName: "short" })
    .formatToParts(now)
    .find((p) => p.type === "timeZoneName")?.value;
  const zone = zonePart && !/^(UTC|GMT)/.test(zonePart) ? ` ${zonePart}` : "";
  return `${date} ${time}${zone}`;
}

/** Long session date, e.g. "Saturday Aug 1, 2026" (coder desktop home banner). */
function formatLongDate(now: Date): string {
  const weekday = now.toLocaleDateString("en-US", { weekday: "long" });
  const rest = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return `${weekday} ${rest}`;
}

/** The session date/time shown at the right of the context strip (`variant="date"`: long date only). */
export function SessionClock({ className, variant = "stamp" }: { className?: string; variant?: "stamp" | "date" }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <time className={className} dateTime={now ? now.toISOString() : undefined} suppressHydrationWarning>
      {now ? (variant === "date" ? formatLongDate(now) : formatNow(now)) : " "}
    </time>
  );
}
