"use client";

import { useEffect, useState } from "react";
import { LayoutDashboard } from "lucide-react";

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
        month: "short",
        year: "numeric",
        timeZone: "Africa/Lagos",
      }).format(now)
    : "Loading date...";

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
    <section className="relative overflow-hidden rounded-2xl border border-border/60 bg-linear-to-br from-primary/10 via-card to-card p-4 shadow-sm sm:p-8 lg:p-10">
      <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-20 right-1/4 h-40 w-40 rounded-full bg-primary/5 blur-3xl" />
      {/* Background decoration */}

      <div className="flex flex-col gap-3 sm:gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Dashboard heading */}
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 sm:flex dark:bg-emerald-500">
              <LayoutDashboard className="h-6 w-6" />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-emerald-600 sm:text-3xl">
                Dashboard Overview
              </h1>

              <p className="mt-1 text-xs leading-6 text-muted-foreground">
                Welcome to your dashboard. Here's what's happening today.
              </p>
            </div>
          </div>
        </div>

        {/* Date and live clock */}
        <div className="grid grid-cols-2 gap-6  sm:grid-cols-2 lg:min-w-98">
          <div className="flex items-center gap-3 rounded-xl backdrop-blur-sm">
            <div className="">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Today
              </p>
              <p className="mt-1 text-xs font-semibold leading-5 text-emerald-600/90 sm:text-sm">
                {date}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl backdrop-blur-sm">
            <div className="">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Lagos Time
              </p>
              <p className="mt-1 text-xs font-bold tabular-nums text-emerald-600/90 sm:text-base">
                {time.toUpperCase()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Brand accent */}
      {/* <div className="h-1 w-full bg-linear-to-r from-emerald-600 via-teal-500 to-transparent dark:from-emerald-500 dark:via-teal-400" /> */}
    </section>
  );
}
