"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  Clock3,
  MapPin,
  Search,
  SlidersHorizontal,
  Wallet,
  Wrench,
} from "lucide-react";

import { saveWorkerJob, unsaveWorkerJob } from "./actions";

type AvailableJob = {
  id: string;
  title: string;
  description: string | null;
  budget: number | null;
  currency: string;
  status: string;
  is_urgent: boolean;
  preferred_date: string | null;
  preferred_time: string | null;
  city: string | null;
  state: string | null;
  created_at: string;
  category: { id: string; name: string } | null;
  service: { id: string; name: string } | null;
  directAssignment: { id: string; status: string } | null;
  isSaved: boolean;
};

type Props = {
  jobs: AvailableJob[];
};

type TabValue = "all" | "recent" | "direct" | "saved";

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
  }).format(date);
}

function formatCurrency(amount: number | null, currency: string) {
  if (amount === null) return "No budget specified";

  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: currency || "NGN",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency || "NGN"} ${amount.toLocaleString()}`;
  }
}

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

export default function AvailableJobsList({ jobs }: Props) {
  const [activeTab, setActiveTab] = useState<TabValue>("all");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [urgencyFilter, setUrgencyFilter] = useState("all");
  const [savedIds, setSavedIds] = useState(
    () => new Set(jobs.filter((job) => job.isSaved).map((job) => job.id)),
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [isPending, startTransition] = useTransition();

  const unassignedJobs = useMemo(
    () => jobs.filter((job) => !job.directAssignment),
    [jobs],
  );

  const recentJobs = useMemo(
    () =>
      [...unassignedJobs]
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        )
        .slice(0, 10),
    [unassignedJobs],
  );

  const directJobs = useMemo(
    () => jobs.filter((job) => job.directAssignment),
    [jobs],
  );

  const savedJobs = useMemo(
    () => jobs.filter((job) => savedIds.has(job.id)),
    [jobs, savedIds],
  );

  const categories = useMemo(
    () =>
      Array.from(
        new Map(
          jobs
            .filter((job) => job.category)
            .map((job) => [
              job.category!.id,
              {
                id: job.category!.id,
                name: job.category!.name,
              },
            ]),
        ).values(),
      ).sort((a, b) => a.name.localeCompare(b.name)),
    [jobs],
  );

  const tabJobs = useMemo(() => {
    switch (activeTab) {
      case "recent":
        return recentJobs;
      case "direct":
        return directJobs;
      case "saved":
        return savedJobs;
      default:
        return unassignedJobs;
    }
  }, [activeTab, recentJobs, directJobs, savedJobs, unassignedJobs]);

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tabJobs.filter((job) => {
      const matchesSearch =
        !query ||
        job.title.toLowerCase().includes(query) ||
        (job.description ?? "").toLowerCase().includes(query) ||
        (job.category?.name ?? "").toLowerCase().includes(query) ||
        (job.service?.name ?? "").toLowerCase().includes(query) ||
        [job.city, job.state]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesCategory =
        categoryFilter === "all" || job.category?.id === categoryFilter;

      const matchesUrgency =
        urgencyFilter === "all" ||
        (urgencyFilter === "urgent" && job.is_urgent) ||
        (urgencyFilter === "standard" && !job.is_urgent);

      return matchesSearch && matchesCategory && matchesUrgency;
    });
  }, [tabJobs, search, categoryFilter, urgencyFilter]);

  const urgentCount = tabJobs.filter((job) => job.is_urgent).length;

  const tabs: {
    value: TabValue;
    label: string;
    count: number;
  }[] = [
    { value: "all", label: "All jobs", count: unassignedJobs.length },
    { value: "recent", label: "Recent", count: recentJobs.length },
    { value: "direct", label: "Direct assignments", count: directJobs.length },
    { value: "saved", label: "Saved jobs", count: savedJobs.length },
  ];

  const hasFilters =
    search.trim() !== "" || categoryFilter !== "all" || urgencyFilter !== "all";

  function clearFilters() {
    setSearch("");
    setCategoryFilter("all");
    setUrgencyFilter("all");
  }

  function handleTabChange(tab: TabValue) {
    setActiveTab(tab);
    clearFilters();
    setActionError("");
  }

  function handleSaveToggle(job: AvailableJob) {
    if (savingId || isPending) return;

    const currentlySaved = savedIds.has(job.id);

    setActionError("");
    setSavingId(job.id);

    startTransition(async () => {
      const result = currentlySaved
        ? await unsaveWorkerJob(job.id)
        : await saveWorkerJob(job.id);

      if (result.success) {
        setSavedIds((previous) => {
          const next = new Set(previous);

          if (currentlySaved) {
            next.delete(job.id);
          } else {
            next.add(job.id);
          }

          return next;
        });
      } else {
        setActionError(result.error || "Something went wrong.");
      }

      setSavingId(null);
    });
  }

  const emptyTitle =
    activeTab === "saved"
      ? "No saved jobs yet"
      : activeTab === "direct"
        ? "No direct assignments yet"
        : activeTab === "recent"
          ? "No recent jobs"
          : "No available jobs right now";

  const emptyDescription =
    activeTab === "saved"
      ? "Save interesting requests to keep them here and review them later."
      : activeTab === "direct"
        ? "When a customer request is assigned directly to you, it will appear here."
        : activeTab === "recent"
          ? "New customer requests will appear here as they become available."
          : "There are currently no unassigned customer requests. Check back later for new opportunities.";

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <section className="border-b border-border mt-8">
        <div className="-mb-px flex gap-5 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => handleTabChange(tab.value)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 text-sm font-semibold transition ${
                activeTab === tab.value
                  ? "border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  activeTab === tab.value
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Search and filters */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          <h2 className="text-sm font-semibold text-foreground">
            Find the right job
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
          <label className="relative block">
            <span className="sr-only">Search jobs</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by title, service or location..."
              className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
          </label>

          <label>
            <span className="sr-only">Filter by category</span>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-7">
          <span className="mr-1 text-xs font-medium text-muted-foreground">
            Priority:
          </span>

          {[
            { value: "all", label: "All" },
            { value: "urgent", label: "Urgent" },
            { value: "standard", label: "Standard" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setUrgencyFilter(option.value)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                urgencyFilter === option.value
                  ? "border-emerald-700 bg-emerald-700 text-white dark:border-emerald-600 dark:bg-emerald-600"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {option.label}
            </button>
          ))}

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto text-xs font-semibold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Results heading */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {tabs.find((tab) => tab.value === activeTab)?.label}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Showing {filteredJobs.length}{" "}
              {filteredJobs.length === 1 ? "request" : "requests"}
              {activeTab === "recent" ? " · Latest 10 available requests" : ""}
            </p>
          </div>

          {urgentCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              {urgentCount} urgent
            </span>
          )}
        </div>

        {actionError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300"
          >
            {actionError}
          </div>
        )}

        {/* Separated job rows */}
        {filteredJobs.length > 0 ? (
          <div className="mt-3 divide-y divide-border border-y border-border">
            {filteredJobs.map((job) => {
              const isSaved = savedIds.has(job.id);
              const isSaving = savingId === job.id;

              return (
                <article
                  key={job.id}
                  className="py-5 transition-colors first:pt-5 last:pb-5 hover:bg-muted/30 sm:px-3"
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="mt-0.5 hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 sm:flex">
                      <Wrench className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="min-w-0 text-base font-semibold text-foreground">
                          {job.title}
                        </h3>

                        {job.is_urgent && (
                          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                            Urgent
                          </span>
                        )}

                        {job.directAssignment && (
                          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                            Direct assignment
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {job.category?.name ?? "Service request"}
                        {job.service?.name ? ` · ${job.service.name}` : ""}
                      </p>

                      {job.description && (
                        <p className="mt-2 line-clamp-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                          {job.description}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Wallet className="h-3.5 w-3.5 shrink-0" />
                          <span className="font-semibold text-foreground">
                            {formatCurrency(job.budget, job.currency)}
                          </span>
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          {[job.city, job.state].filter(Boolean).join(", ") ||
                            "Location not specified"}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 className="h-3.5 w-3.5 shrink-0" />
                          Posted {formatDate(job.created_at)}
                        </span>
                      </div>

                      {(job.preferred_date || job.preferred_time) && (
                        <div className="mt-2 inline-flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                          <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Preferred:{" "}
                            {job.preferred_date
                              ? formatDate(job.preferred_date)
                              : "Flexible date"}
                            {job.preferred_time
                              ? ` · ${job.preferred_time}`
                              : ""}
                          </span>
                        </div>
                      )}

                      {job.directAssignment && (
                        <p className="mt-2 text-xs font-medium capitalize text-blue-700 dark:text-blue-300">
                          Assignment status:{" "}
                          {formatStatus(job.directAssignment.status)}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <Link
                          href={`/dashboard/worker/jobs/${job.id}`}
                          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3.5 text-xs font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                        >
                          View request
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleSaveToggle(job)}
                          disabled={isPending || savingId !== null}
                          aria-label={isSaved ? "Remove saved job" : "Save job"}
                          title={isSaved ? "Remove saved job" : "Save job"}
                          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-muted-foreground transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
                        >
                          {isSaved ? (
                            <BookmarkCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                          {isSaving
                            ? "Saving..."
                            : isSaved
                              ? "Saved"
                              : "Save job"}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-3 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              {activeTab === "saved" ? (
                <Bookmark className="h-6 w-6" />
              ) : (
                <Search className="h-6 w-6" />
              )}
            </div>

            <h3 className="mt-4 font-semibold text-foreground">
              {hasFilters ? "No matching requests" : emptyTitle}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {hasFilters
                ? "Try a different search, choose another category, or clear your filters."
                : emptyDescription}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 inline-flex h-9 items-center justify-center rounded-lg border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-muted"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
