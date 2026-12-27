"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Search,
  ChevronRight,
  X,
  ClipboardList,
  Heart,
  Users,
} from "lucide-react";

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

type CustomerExploreProps = {
  categories: ServiceCategory[];
};

export default function CustomerExplore({ categories }: CustomerExploreProps) {
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!query) return categories.slice(0, 6);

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
          return {
            ...category,
            children: matchingChildren,
          };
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
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-8">
      {/* Heading */}
      <div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Explore services
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Find the right service for your home, errands and everyday needs.
        </p>
      </div>

      {/* Search and browse all */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative">
          <h2 className="text-lg font-semibold text-foreground">
            What do you need help with?
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Search for a service or browse popular categories.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-input bg-background px-4 transition focus-within:ring-2 focus-within:ring-primary/30">
              <Search className="h-5 w-5 shrink-0 text-muted-foreground" />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Try cleaning, plumbing, delivery..."
                aria-label="Search service categories"
                className="h-12 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <Link
              href="/services"
              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              Browse all services
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="mb-10">
        <div className="grid grid-cols-1 gap-2 sm:gap-4 sm:grid-cols-3">
          <Link
            href="/dashboard/customer/workers"
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all hover:border-emerald-500/40 hover:bg-emerald-500/5 hover:shadow-md"
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 transition-colors group-hover:bg-emerald-500 group-hover:text-white dark:text-emerald-400">
              <Users className="size-6" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-foreground">Find Workers</h3>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                Discover service professionals.
              </p>
            </div>

            <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-emerald-600" />
          </Link>

          <Link
            href="/dashboard/customer/favorites"
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all hover:border-emerald-500/40 hover:bg-emerald-500/5 hover:shadow-md"
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 transition-colors group-hover:bg-emerald-500 group-hover:text-white dark:text-emerald-400">
              <Heart className="size-6" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-foreground">My Favourites</h3>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                Revisit your saved workers.
              </p>
            </div>

            <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-emerald-600" />
          </Link>

          <Link
            href="/dashboard/customer/requests"
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all hover:border-emerald-500/40 hover:bg-emerald-500/5 hover:shadow-md"
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 transition-colors group-hover:bg-emerald-500 group-hover:text-white dark:text-emerald-400">
              <ClipboardList className="size-6" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-foreground">My Requests</h3>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                Track your service requests.
              </p>
            </div>

            <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-emerald-600" />
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              {query ? "Search results" : "Browse by category"}
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {query
                ? `Showing results for "${search.trim()}".`
                : "Explore services across our available categories."}
            </p>
          </div>

          {query && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              <X className="h-4 w-4" />
              Clear search
            </button>
          )}
        </div>

        {query && (
          <p className="mb-4 text-xs text-muted-foreground">
            {resultCount} {resultCount === 1 ? "result" : "results"} found
          </p>
        )}

        {filteredCategories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
              <Search className="h-6 w-6 text-muted-foreground" />
            </div>

            <h3 className="mt-4 font-semibold text-foreground">
              No matching services found
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Try another search term or browse the complete service catalogue.
            </p>

            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-5 text-sm font-semibold text-primary hover:underline"
            >
              Browse categories
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCategories.map((category) => {
              const childrenToShow = query
                ? category.children
                : category.children.slice(0, 3);

              return (
                <article
                  key={category.id}
                  className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-4 shadow-sm transition duration-200 hover:border-primary/40 hover:shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10 text-primary">
                      {category.image_url ? (
                        <Image
                          src={category.image_url}
                          alt={category.name}
                          width={48}
                          height={48}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ServiceIcon name={category.icon} className="h-6 w-6" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/services/${category.slug}`}
                        className="font-semibold text-foreground transition hover:text-primary"
                      >
                        {category.name}
                      </Link>

                      {category.description && (
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                          {category.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {childrenToShow.length > 0 ? (
                    <div className="mt-5 space-y-1 border-t border-border pt-3">
                      {childrenToShow.map((child) => (
                        <Link
                          key={child.id}
                          href={`/services/${category.slug}/${child.slug}`}
                          className="group flex items-center justify-between gap-3 rounded-lg px-2 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-primary"
                        >
                          <span className="min-w-0 truncate">{child.name}</span>

                          <ArrowRight className="h-4 w-4 shrink-0 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
                      Explore this category to discover available services.
                    </p>
                  )}

                  <div className="mt-auto pt-4">
                    <Link
                      href={`/services/${category.slug}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                    >
                      Explore category
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Full catalogue */}
      {!query && (
        <section className="flex flex-col gap-4 rounded-2xl border border-primary/15 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <h2 className="font-semibold text-foreground">
              Looking for something specific?
            </h2>

            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Visit the complete catalogue to explore all available service
              categories and options.
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            Explore all services
          </Link>
        </section>
      )}
    </div>
  );
}
