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
  CreditCard,
  FaceAngry,
  Heart,
  Home,
  MapPin,
  PlusCircleIcon,
  Search,
  Settings,
  UserRound,
  Users,
} from "lucide-react";

import { AccountDropdown } from "./profile-menu";
import { DashboardNavbar } from "../navigation/dashboard-navbar";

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
        href: "/dashboard/customer/explore",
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
        label: "Requests",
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

const mobileNavigation: NavItem[] = [
  {
    label: "Home",
    href: "/dashboard/customer",
    icon: Home,
  },

  {
    label: "New Request",
    href: "/dashboard/customer/requests/new",
    icon: PlusCircleIcon,
  },
  {
    label: "Jobs",
    href: "/dashboard/customer/jobs",
    icon: BriefcaseBusiness,
  },
  {
    label: "Notifications",
    href: "/dashboard/notifications",
    icon: Bell,
  },
  {
    label: "Account",
    href: "/dashboard/customer/account",
    icon: UserRound,
  },
];

function isPathActive(pathname: string, item: NavItem) {
  return (
    pathname === item.href ||
    (item.href !== "/dashboard/customer" &&
      pathname.startsWith(`${item.href}/`))
  );
}

function shouldShowCustomerMobileNavigation(pathname: string) {
  const allowedPaths = [
    "/dashboard/customer",
    "/dashboard/customer/requests/new",
    "/dashboard/customer/jobs",
    "/dashboard/notifications",
    "/dashboard/customer/account",
  ];

  return allowedPaths.includes(pathname);
}

function isMobileTabActive(pathname: string, item: NavItem) {
  if (item.href === "/dashboard/customer") {
    return pathname === item.href;
  }

  if (item.href === "/dashboard/notifications") {
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  if (item.href === "/dashboard/customer/explore") {
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  return isPathActive(pathname, item);
}

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;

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

      {active && (
        <ChevronRight className="h-4 w-4 shrink-0 text-emerald-700/70 dark:text-emerald-300/70" />
      )}
    </Link>
  );
}

function CustomerMobileNavigation({ pathname }: { pathname: string }) {
  const { unreadCount } = useNotificationCount();

  return (
    <nav
      aria-label="Customer navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 px-2 pt-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.05)] backdrop-blur-xl dark:shadow-black/20 lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {mobileNavigation.map((item) => {
          const Icon = item.icon;
          const active = isMobileTabActive(pathname, item);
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

  const showBottomNavigation = shouldShowCustomerMobileNavigation(pathname);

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

  const currentPage =
    pathname === "/dashboard/notifications"
      ? "Notifications"
      : pathname.startsWith("/dashboard/support")
        ? "Support"
        : pathname.startsWith("/dashboard/disputes")
          ? "Disputes"
          : pathname === "/dashboard/customer/requests/new"
            ? "New Request"
            : pathname.startsWith("/dashboard/customer/requests/")
              ? "Request Details"
              : pathname === "/dashboard/customer/requests"
                ? "My Requests"
                : pathname === "/dashboard/customer/jobs"
                  ? "Jobs"
                  : pathname.startsWith("/dashboard/customer/jobs/")
                    ? "Job Details"
                    : (matchingItem?.label ?? "Dashboard");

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

  const validAvatarUrl =
    typeof avatarUrl === "string" &&
    (avatarUrl.startsWith("https://") ||
      avatarUrl.startsWith("http://") ||
      avatarUrl.startsWith("/"));
  return (
    <NotificationCountProvider>
      <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-70 flex-col border-r border-border bg-card shadow-sm lg:flex">
          {/* Branding */}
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

          {/* Customer profile */}
          <Link href="/dashboard/customer/profile">
            <div className="mx-4 mt-5 rounded-2xl border border-border bg-muted/60 p-3.5 transition-colors hover:border-primary/30 hover:bg-muted">
              <div className="flex items-center gap-3">
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-linear-to-br from-emerald-700 to-emerald-900 text-sm font-bold text-white ring-4 ring-background">
                  {validAvatarUrl && avatarUrl ? (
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
          </Link>

          {/* Desktop navigation */}
          <nav className="flex-1 overflow-y-auto px-4 pb-5 pt-6">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
              Workspace
            </p>

            <div className="space-y-2">
              <SidebarLink
                item={overviewItem}
                active={pathname === overviewItem.href}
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

        {/* Main dashboard */}
        <div className="lg:pl-70">
          <DashboardNavbar
            role="customer"
            currentPage={currentPage}
            firstName={firstName}
            lastName={lastName}
            avatarUrl={avatarUrl}
            showMobileBottomTabs={showBottomNavigation}
            showMenuButton={false}
          >
            <AccountDropdown
              role="customer"
              firstName={firstName}
              lastName={lastName}
              avatarUrl={avatarUrl}
            />
          </DashboardNavbar>

          <main
            className={`min-h-[calc(100vh-72px)] bg-background px-4 py-5 transition-colors duration-200 sm:px-6 sm:py-8 lg:px-8 lg:py-9 ${
              showBottomNavigation
                ? "pb-20 sm:pb-28 lg:pb-9"
                : "pb-5 sm:pb-8 lg:pb-9"
            }`}
          >
            <div className="mx-auto w-full max-w-360">{children}</div>
          </main>
        </div>

        {/* Mobile bottom navigation */}
        {showBottomNavigation && (
          <CustomerMobileNavigation pathname={pathname} />
        )}
      </div>
    </NotificationCountProvider>
  );
}
