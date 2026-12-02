"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ComponentType, ReactNode } from "react";

import {
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  CreditCard,
  FaceAngry,
  Heart,
  Home,
  MapPin,
  Search,
  Settings,
  UserRound,
  Users,
  X,
} from "lucide-react";

import { AccountDropdown } from "./profile-menu";
import { SupportButton } from "./support-button";
import { DashboardNavbar } from "../navigation/dashboard-navbar";

type NavItem = {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

type CustomerDashboardShellProps = {
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  platformLogoUrl?: string | null;
  platformName?: string;
  platformDescription?: string;
  children: ReactNode;
};

const overviewItem: NavItem = {
  label: "Overview",
  href: "/dashboard/customer",
  icon: Home,
};

const customerNavigation: NavGroup[] = [
  {
    label: "Services",
    items: [
      {
        label: "Find Services",
        href: "/services",
        icon: Search,
      },
      {
        label: "Find Workers",
        href: "/dashboard/customer/workers",
        icon: Users,
      },
      {
        label: "Favorites",
        href: "/dashboard/customer/favorites",
        icon: Heart,
      },
    ],
  },
  {
    label: "Requests & Jobs",
    items: [
      {
        label: "My Requests",
        href: "/dashboard/customer/requests",
        icon: ClipboardList,
      },
      {
        label: "Jobs",
        href: "/dashboard/customer/jobs",
        icon: BriefcaseBusiness,
      },
    ],
  },
  {
    label: "Payments & Support",
    items: [
      {
        label: "Payments History",
        href: "/dashboard/customer/payments",
        icon: CreditCard,
      },
      {
        label: "Disputes",
        href: "/dashboard/disputes",
        icon: FaceAngry,
      },
    ],
  },
  {
    label: "Account",
    items: [
      {
        label: "Addresses",
        href: "/dashboard/customer/addresses",
        icon: MapPin,
      },
      {
        label: "Profile",
        href: "/dashboard/customer/profile",
        icon: UserRound,
      },
      {
        label: "Settings",
        href: "/dashboard/customer/settings",
        icon: Settings,
      },
    ],
  },
];

function isPathActive(pathname: string, item: NavItem) {
  return (
    pathname === item.href ||
    (item.href !== "/dashboard/customer" &&
      pathname.startsWith(`${item.href}/`))
  );
}

function SidebarLink({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate: () => void;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`group relative flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-all duration-150 ${
        active
          ? "bg-emerald-50 text-emerald-800 shadow-sm shadow-emerald-900/5 dark:bg-emerald-500/15 dark:text-emerald-300 dark:shadow-none"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {active && (
        <span className="absolute bottom-2.5 left-0 top-2.5 w-0.75 rounded-r-full bg-emerald-700 dark:bg-emerald-400" />
      )}

      <Icon
        className={`h-4.5 w-4.5 shrink-0 transition-colors ${
          active
            ? "text-emerald-700 dark:text-emerald-300"
            : "text-muted-foreground group-hover:text-foreground"
        }`}
      />

      <span className="min-w-0 flex-1">{item.label}</span>

      {active && (
        <ChevronRight className="h-4 w-4 shrink-0 text-emerald-700/70 dark:text-emerald-300/70" />
      )}
    </Link>
  );
}

export function CustomerDashboardShell({
  firstName,
  lastName,
  avatarUrl,
  platformLogoUrl,
  platformName = "Emirate ErrandHub",
  platformDescription = "Services made easier.",
  children,
}: CustomerDashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    Services: true,
  });

  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  const allItems = [
    overviewItem,
    ...customerNavigation.flatMap((group) => group.items),
  ];

  const matchingItem = [...allItems]
    .filter((item) => isPathActive(pathname, item))
    .sort((a, b) => b.href.length - a.href.length)[0];

  const currentPage = matchingItem?.label ?? "Dashboard";

  useEffect(() => {
    const activeGroup = customerNavigation.find((group) =>
      group.items.some((item) => isPathActive(pathname, item)),
    );

    if (activeGroup) {
      setOpenGroups((previous) => ({
        ...previous,
        [activeGroup.label]: true,
      }));
    }
  }, [pathname]);

  function toggleGroup(groupLabel: string) {
    setOpenGroups((previous) => ({
      ...previous,
      [groupLabel]: !previous[groupLabel],
    }));
  }

  async function handleLogout() {
    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (response.ok) {
        router.push("/login");
        router.refresh();
        return;
      }
    } catch {
      // Keep the existing page in place if logout fails.
    }

    setLoggingOut(false);
  }

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-emerald-950/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-70 flex-col border-r border-border bg-card shadow-xl shadow-black/5 transition-transform duration-200 dark:shadow-black/20 lg:translate-x-0 lg:shadow-none ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-19 shrink-0 items-center justify-between border-b border-border px-5">
          <Link
            href="/"
            className="group flex min-w-0 items-center gap-3"
            onClick={() => setMobileOpen(false)}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-emerald-50 dark:bg-emerald-500/15">
              {platformLogoUrl ? (
                <Image
                  src={platformLogoUrl}
                  alt="Emirate ErrandHub logo"
                  width={40}
                  height={40}
                  unoptimized
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-md shadow-emerald-900/15 transition group-hover:bg-emerald-800">
                  <BriefcaseBusiness className="h-5 w-5" />
                </span>
              )}
            </span>

            <span className="min-w-0">
              <span className="block truncate text-[15px] font-bold tracking-tight text-foreground">
                {platformName}
              </span>

              <span className="mt-0.5 block truncate text-[10px] font-semibold uppercase tracking-[0.17em] text-muted-foreground">
                {platformDescription}
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-xl p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mx-4 mt-5 rounded-2xl border border-border bg-muted/60 p-3.5">
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-linear-to-br from-emerald-700 to-emerald-900 text-sm font-bold text-white ring-4 ring-background">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={`${firstName} ${lastName}`}
                  fill
                  unoptimized
                  sizes="44px"
                  className="object-cover"
                />
              ) : (
                initials || "U"
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {firstName} {lastName}
              </p>

              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                Customer
              </p>
            </div>

            <span
              className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-100 dark:ring-emerald-500/15"
              title="Account"
            />
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 pb-5 pt-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Workspace
          </p>

          <div className="space-y-2">
            <SidebarLink
              item={overviewItem}
              active={pathname === overviewItem.href}
              onNavigate={() => setMobileOpen(false)}
            />

            {customerNavigation.map((group) => {
              const expanded = !!openGroups[group.label];

              const groupActive = group.items.some((item) =>
                isPathActive(pathname, item),
              );

              return (
                <div key={group.label}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.label)}
                    aria-expanded={expanded}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[13px] font-semibold transition ${
                      groupActive
                        ? "text-emerald-800 dark:text-emerald-300"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <span className="flex-1">{group.label}</span>

                    <ChevronDown
                      className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${
                        expanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {expanded && (
                    <div className="ml-2 mt-1 space-y-1 border-l border-border pl-3">
                      {group.items.map((item) => (
                        <SidebarLink
                          key={item.href}
                          item={item}
                          active={matchingItem?.href === item.href}
                          onNavigate={() => setMobileOpen(false)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>
      </aside>

      <div className="lg:pl-70">
        <DashboardNavbar
          role="customer"
          currentPage={currentPage}
          onMenuClick={() => setMobileOpen(true)}
        >
          <AccountDropdown
            role="customer"
            firstName={firstName}
            lastName={lastName}
            avatarUrl={avatarUrl}
          />
        </DashboardNavbar>

        <main className="min-h-[calc(100vh-72px)] bg-background px-4 py-6 transition-colors duration-200 sm:px-6 sm:py-8 lg:px-8 lg:py-9">
          <div className="mx-auto w-full max-w-360">{children}</div>
        </main>

        {/* <SupportButton /> */}
      </div>
    </div>
  );
}
