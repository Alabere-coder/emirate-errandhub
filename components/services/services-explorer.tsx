"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Check, Search, Sparkles, X } from "lucide-react";

import { ServiceIcon } from "@/components/services/service-icon";

type ServiceCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  children: ServiceCategory[];
};

type ServicesExplorerProps = {
  categories: ServiceCategory[];
};

const iconTileClass =
  "flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/15";

const brandTextClass =
  "text-emerald-800 transition-colors hover:text-emerald-950 dark:text-emerald-400 dark:hover:text-emerald-300";

export default function ServicesExplorer({
  categories,
}: ServicesExplorerProps) {
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!query) return categories.slice(0, 4);

    return categories
      .map((category) => {
        const parentMatches = [
          category.name,
          category.description ?? "",
          category.slug,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

        const matchingChildren = category.children.filter((child) =>
          [child.name, child.description ?? "", child.slug, category.name]
            .join(" ")
            .toLowerCase()
            .includes(query),
        );

        if (parentMatches) return category;

        if (matchingChildren.length > 0) {
          return { ...category, children: matchingChildren };
        }

        return null;
      })
      .filter((category): category is ServiceCategory => category !== null);
  }, [categories, query]);

  const resultCount = filteredCategories.reduce(
    (total, category) =>
      total + (category.children.length > 0 ? category.children.length : 1),
    0,
  );

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Hero */}

      <section className="border-b border-border bg-muted/40 dark:bg-muted/20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8 lg:py-24">
          {/* Hero content */}
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Everyday tasks, made easier
            </div>

            <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              The right help,
              <span className="block text-emerald-600 dark:text-emerald-400">
                right when you need it.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Find services for your home, repairs, errands, deliveries and
              everyday needs — all in one place.
            </p>

            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Browse service categories
              </span>

              <span className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Find help for your needs
              </span>
            </div>
          </div>

          {/* Search */}
          <div className="rounded-3xl border border-border bg-card p-4 shadow-xl shadow-black/5 sm:p-6 dark:shadow-black/20">
            <div className="mb-4">
              <p className="text-lg font-semibold text-card-foreground">
                What do you need help with?
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                Search for a service or browse the categories below.
              </p>
            </div>

            <label htmlFor="service-search" className="sr-only">
              Search service categories
            </label>

            <div className="flex items-center gap-3 rounded-2xl border border-input bg-background p-2 pl-4 transition focus-within:ring-2 focus-within:ring-emerald-500/50">
              <Search className="h-5 w-5 shrink-0 text-muted-foreground" />

              <input
                id="service-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="e.g. cleaning, plumbing, delivery"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear service search"
                  className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              Search matches category names and descriptions. Select a category
              below to explore its services.
            </p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section
        id="service-categories"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Explore ErrandHub
            </p>

            <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {query ? "Search results" : "Explore service categories"}
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              {query
                ? `Results for "${search.trim()}".`
                : "Choose a category to find the service that suits your needs."}
            </p>
          </div>

          {query ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-emerald-300 hover:bg-muted dark:hover:border-emerald-800"
            >
              <X className="h-4 w-4" />
              Clear search
            </button>
          ) : (
            <Link
              href="/services/categories"
              className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-foreground transition hover:text-emerald-700 dark:hover:text-emerald-400"
            >
              All categories
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {filteredCategories.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
              <Search className="h-6 w-6 text-muted-foreground" />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-foreground">
              No matching categories found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Try a different search term, such as cleaning, repairs, shopping
              or delivery.
            </p>

            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              Browse categories
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <>
            {query && (
              <p className="mb-5 text-sm text-muted-foreground">
                {resultCount} {resultCount === 1 ? "result" : "results"} found
              </p>
            )}

            <div className="space-y-10">
              {filteredCategories.map((category) => {
                const childrenToShow = query
                  ? category.children
                  : category.children.slice(0, 4);

                return (
                  <section key={category.id}>
                    <div className="mb-5 flex items-start gap-4">
                      <div className={iconTileClass}>
                        {category.image_url ? (
                          <Image
                            src={category.image_url}
                            alt={category.name}
                            width={48}
                            height={48}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ServiceIcon
                            name={category.icon}
                            className="h-6 w-6"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-bold text-foreground sm:text-xl">
                          {category.name}
                        </h3>

                        {category.description && (
                          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                            {category.description}
                          </p>
                        )}
                      </div>

                      <Link
                        href={`/services/${category.slug}`}
                        className="hidden shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-emerald-800 dark:hover:text-emerald-400 sm:inline-flex"
                      >
                        View all
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>

                    {childrenToShow.length > 0 ? (
                      <div className="grid gap-4 grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {childrenToShow.map((child) => (
                          <Link
                            key={child.id}
                            href={`/services/${category.slug}/${child.slug}`}
                            className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-950/5 dark:hover:border-emerald-800 dark:hover:shadow-black/20"
                          >
                            <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-muted text-foreground transition group-hover:bg-emerald-100 group-hover:text-emerald-800 dark:group-hover:bg-emerald-400/10 dark:group-hover:text-emerald-300">
                              {child.image_url ? (
                                <Image
                                  src={child.image_url}
                                  alt={child.name}
                                  width={48}
                                  height={48}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <ServiceIcon
                                  name={child.icon}
                                  className="h-6 w-6"
                                />
                              )}
                            </div>

                            <h4 className="mt-4 font-semibold text-foreground">
                              {child.name}
                            </h4>

                            {child.description && (
                              <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                                {child.description}
                              </p>
                            )}

                            <div className="mt-auto flex items-center justify-between pt-5 text-sm font-semibold text-emerald-800 dark:text-emerald-400">
                              <span className="pt-3">Explore service</span>

                              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <Link
                        href={`/services/${category.slug}`}
                        className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-4 text-sm font-semibold text-foreground transition hover:border-emerald-300 hover:text-emerald-800 dark:hover:border-emerald-800 dark:hover:text-emerald-400"
                      >
                        Explore {category.name}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}

                    <div className="mt-4 sm:hidden">
                      <Link
                        href={`/services/${category.slug}`}
                        className={`inline-flex items-center gap-1.5 text-sm font-semibold ${brandTextClass}`}
                      >
                        View all {category.name}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </section>
                );
              })}
            </div>

            {!query && (
              <div className="mt-12 rounded-3xl bg-emerald-950 px-6 py-8 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:px-8">
                <div>
                  <h3 className="text-xl font-bold text-white">
                    Looking for something specific?
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-emerald-100/80">
                    Explore the full category directory to find more options.
                  </p>
                </div>

                <Link
                  href="/services/categories"
                  className="mt-5 inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-50 sm:mt-0"
                >
                  Browse all categories
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
