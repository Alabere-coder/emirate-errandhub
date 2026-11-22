"use client";

import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";

export function DashboardHeading() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());

    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const date = now
    ? new Intl.DateTimeFormat("en-NG", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Africa/Lagos",
      }).format(now)
    : "";

  const time = now
    ? new Intl.DateTimeFormat("en-NG", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
        timeZone: "Africa/Lagos",
      }).format(now)
    : "--:--:--";

  return (
    <div className="flex flex-col gap-2">
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">
        Dashboard Overview
      </h1>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400">
          {date || "Loading date..."}
        </p>

        <div className=" flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Clock3 className="size-4 text-emerald-600 dark:text-emerald-400" />
          <span className="font-semibold tabular-nums text-foreground">
            {time}
          </span>
        </div>
      </div>
    </div>
  );
}
