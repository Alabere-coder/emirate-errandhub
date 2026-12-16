"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { ComponentType, ReactNode } from "react";

import {
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Clock3,
  FaceAngry,
  FileCheck,
  Home,
  Images,
  MapPin,
  Phone,
  Search,
  Settings,
  Star,
  UserRound,
  Wallet,
  WalletCards,
} from "lucide-react";

import { AccountDropdown } from "./profile-menu";
import { DashboardNavbar } from "../navigation/dashboard-navbar";
import { SupportButton } from "./support-button";
import {
  NotificationCountProvider,
  useNotificationCount,
} from "@/components/notifications/notification-count-provider";

type NavItem = {
  label: string;
  href: string;
  icon: ComponentType<{
    className?: string;
    strokeWidth?: number;
  }>;
  badge?: string;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

type WorkerDashboardShellProps = {
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  platformLogoUrl?: string | null;
  platformName?: string;
  platformDescription?: string;
  applicationBadge?: string;
  documentsBadge?: string;
  children: ReactNode;
};

const overviewItem: NavItem = {
  label: "Overview",
  href: "/dashboard/worker",
  icon: Home,
};

const workerNavigation: NavGroup[] = [
  {
    label: "Work",
    items: [
      {
        label: "Available Jobs",
        href: "/dashboard/worker/jobs",
        icon: Search,
      },
      {
        label: "My Jobs",
        href: "/dashboard/worker/jobs/my",
        icon: ClipboardList,
      },
    ],
  },
  {
    label: "My Business",
    items: [
      {
        label: "Service Categories",
        href: "/dashboard/worker/categories",
        icon: BriefcaseBusiness,
      },
      {
        label: "Service Areas",
        href: "/dashboard/worker/service-areas",
        icon: MapPin,
      },
      {
        label: "Availability",
        href: "/dashboard/worker/availability",
        icon: Clock3,
      },
      {
        label: "Portfolio",
        href: "/dashboard/worker/portfolio",
        icon: Images,
      },
      {
        label: "My Reviews",
        href: "/dashboard/worker/reviews",
        icon: Star,
      },
    ],
  },
  {
    label: "Verification",
    items: [
      {
        label: "Application",
        href: "/dashboard/worker/application",
        icon: FileCheck,
      },
      {
        label: "Documents",
        href: "/dashboard/worker/documents",
        icon: FileCheck,
      },
      {
        label: "Phone Verification",
        href: "/dashboard/worker/phone-verification",
        icon: Phone,
      },
    ],
  },
  {
    label: "Finance",
    items: [
      {
        label: "Earnings",
        href: "/dashboard/worker/earnings",
        icon: Wallet,
      },
      {
        label: "Payout Account",
        href: "/dashboard/worker/payout-account",
        icon: WalletCards,
      },
    ],
  },
  {
    label: "Account & Support",
    items: [
      {
        label: "Profile",
        href: "/dashboard/worker/profile",
        icon: UserRound,
      },
      {
        label: "Settings",
        href: "/dashboard/worker/settings",
        icon: Settings,
      },
      {
        label: "Disputes",
        href: "/dashboard/disputes",
        icon: FaceAngry,
      },
    ],
  },
];

const mobileNavigation = [
  {
    label: "Jobs",
    href: "/dashboard/worker",
    icon: Home,
  },

  {
    label: "My Jobs",
    href: "/dashboard/worker/jobs/my",
    icon: ClipboardList,
  },
  {
    label: "Earnings",
    href: "/dashboard/worker/earnings",
    icon: Wallet,
  },
  {
    label: "Notifications",
    href: "/dashboard/notifications",
    icon: Bell,
  },
  {
    label: "Account",
    href: "/dashboard/worker/account",
    icon: UserRound,
  },
];

function isPathActive(pathname: string, item: NavItem) {
  return (
    pathname === item.href ||
    (item.href !== "/dashboard/worker" &&
      pathname.startsWith(`${item.href}/`)) ||
    (item.href === "/dashboard/worker/profile" &&
      pathname === "/dashboard/worker/personal-information")
  );
}

function shouldShowWorkerMobileNavigation(pathname: string) {
  const allowedPaths = [
    "/dashboard/worker",
    "/dashboard/worker/jobs/my",
    "/dashboard/worker/earnings",
    "/dashboard/notifications",
    "/dashboard/worker/account",
  ];

  // Exact matches only: hide navigation on nested pages and other routes.
  return allowedPaths.includes(pathname);
}

function isMobileTabActive(pathname: string, href: string) {
  // Jobs homepage
  if (href === "/dashboard/worker") {
    return pathname === href;
  }

  // Notifications — only active on notification pages
  if (href === "/dashboard/notifications") {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  // My Jobs
  if (href === "/dashboard/worker/jobs/my") {
    return isPathActive(pathname, {
      label: "My Jobs",
      href,
      icon: ClipboardList,
    });
  }

  // Earnings
  if (href === "/dashboard/worker/earnings") {
    return isPathActive(pathname, {
      label: "Earnings",
      href,
      icon: Wallet,
    });
  }

  // Account — profile, settings, business management,
  // verification, payout account, reviews, and disputes.
  if (href === "/dashboard/worker/account") {
    const accountPaths = [
      "/dashboard/worker/account",
      "/dashboard/worker/profile",
      "/dashboard/worker/personal-information",
      "/dashboard/worker/settings",
      "/dashboard/worker/categories",
      "/dashboard/worker/service-areas",
      "/dashboard/worker/availability",
      "/dashboard/worker/portfolio",
      "/dashboard/worker/reviews",
      "/dashboard/worker/application",
      "/dashboard/worker/documents",
      "/dashboard/worker/phone-verification",
      "/dashboard/worker/payout-account",
      "/dashboard/disputes",
    ];

    return accountPaths.some(
      (path) => pathname === path || pathname.startsWith(`${path}/`),
    );
  }

  return false;
}

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;

  const badgeStyles: Record<string, string> = {
    Approved:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    Pending:
      "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    "Under review":
      "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
    Rejected: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300",
    "Action required":
      "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300",
    "Not submitted":
      "bg-muted text-muted-foreground dark:bg-slate-700/60 dark:text-slate-300",
  };

  return (
    <Link
      href={item.href}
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

      {item.badge && (
        <span
          className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-semibold leading-none ${
            badgeStyles[item.badge] ?? "bg-muted text-muted-foreground"
          }`}
        >
          {item.badge}
        </span>
      )}

      {active && (
        <ChevronRight className="h-4 w-4 shrink-0 text-emerald-700/70 dark:text-emerald-300/70" />
      )}
    </Link>
  );
}

function WorkerMobileNavigation({ pathname }: { pathname: string }) {
  const { unreadCount } = useNotificationCount();

  return (
    <nav
      aria-label="Worker navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 px-2 pt-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.05)] backdrop-blur-xl dark:shadow-black/20 lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {mobileNavigation.map((item) => {
          const Icon = item.icon;
          const active = isMobileTabActive(pathname, item.href);
          const isNotifications = item.href === "/dashboard/notifications";

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              aria-label={
                isNotifications && unreadCount > 0
                  ? `Notifications, ${unreadCount} unread`
                  : item.label
              }
              className={`relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center transition-colors ${
                active
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {active && (
                <span className="absolute -top-2 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              )}

              <span className="relative">
                <Icon
                  className={`h-5 w-5 shrink-0 transition-transform ${
                    active ? "scale-105" : ""
                  }`}
                  strokeWidth={active ? 2.4 : 1.9}
                />

                {isNotifications && unreadCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-background">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </span>

              <span
                className={`max-w-full truncate text-[10px] leading-4 ${
                  active ? "font-bold" : "font-medium"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function WorkerDashboardShell({
  firstName,
  lastName,
  avatarUrl,
  platformLogoUrl,
  platformName = "Emirate ErrandHub",
  platformDescription = "Services made easier.",
  applicationBadge,
  documentsBadge,
  children,
}: WorkerDashboardShellProps) {
  const pathname = usePathname();

  const showBottomNavigation = shouldShowWorkerMobileNavigation(pathname);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    Work: true,
  });

  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  const allItems = [
    overviewItem,
    ...workerNavigation.flatMap((group) => group.items),
  ];

  const matchingItem = [...allItems]
    .filter((item) => isPathActive(pathname, item))
    .sort((a, b) => b.href.length - a.href.length)[0];

  const currentPage =
    pathname === "/dashboard/worker/account"
      ? "Account"
      : pathname === "/dashboard/worker/personal-information"
        ? "Personal Information"
        : (matchingItem?.label ?? "Dashboard");

  useEffect(() => {
    const activeGroup = workerNavigation.find((group) =>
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

  return (
    <NotificationCountProvider>
      <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-70 flex-col border-r border-border bg-card shadow-sm lg:flex">
          <div className="flex h-19 shrink-0 items-center border-b border-border px-5">
            <Link href="/" className="group flex min-w-0 items-center gap-3">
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
          </div>

          <Link href="/dashboard/worker/personal-information">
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
                    Service Provider
                  </p>
                </div>

                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-100 dark:ring-emerald-500/15"
                  title="Account"
                />
              </div>
            </div>
          </Link>

          <nav className="flex-1 overflow-y-auto px-4 pb-5 pt-6">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
              Workspace
            </p>

            <div className="space-y-2">
              <SidebarLink
                item={overviewItem}
                active={pathname === overviewItem.href}
              />

              {workerNavigation.map((group) => {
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
                        {group.items.map((item) => {
                          const active = matchingItem?.href === item.href;

                          const itemWithBadge: NavItem = {
                            ...item,
                            badge:
                              item.href === "/dashboard/worker/application"
                                ? applicationBadge
                                : item.href === "/dashboard/worker/documents"
                                  ? documentsBadge
                                  : undefined,
                          };

                          return (
                            <SidebarLink
                              key={item.href}
                              item={itemWithBadge}
                              active={active}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </nav>
        </aside>

        {/* Main dashboard */}
        <div className="lg:pl-70">
          <DashboardNavbar
            role="worker"
            currentPage={currentPage}
            firstName={firstName}
            lastName={lastName}
            avatarUrl={avatarUrl}
            showMobileBottomTabs={showBottomNavigation}
            showMenuButton={false}
          >
            <AccountDropdown
              role="worker"
              firstName={firstName}
              lastName={lastName}
              avatarUrl={avatarUrl}
            />
          </DashboardNavbar>

          <main
            className={`min-h-[calc(100vh-72px)] bg-background px-4 py-5 transition-colors duration-200 sm:px-6 sm:py-8 lg:px-8 lg:py-9 ${
              showBottomNavigation
                ? "pb-28 sm:pb-28 lg:pb-9"
                : "pb-5 sm:pb-8 lg:pb-9"
            }`}
          >
            <div className="mx-auto w-full max-w-360">{children}</div>
          </main>
        </div>

        {/* Mobile bottom navigation */}

        {showBottomNavigation && <WorkerMobileNavigation pathname={pathname} />}
      </div>
    </NotificationCountProvider>
  );
}
