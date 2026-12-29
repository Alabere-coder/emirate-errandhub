"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  BotMessageSquareIcon,
  Home,
  Menu,
  UserRound,
} from "lucide-react";

import { NotificationBell } from "@/components/notifications/notification-bell";

type UserRole = "customer" | "worker" | "admin" | "super_admin";

type DashboardNavbarProps = {
  role: UserRole;
  currentPage: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string | null;
  supportHref?: string;
  onMenuClick?: () => void;
  showMenuButton?: boolean;
  showMobileBottomTabs?: boolean;
  children: ReactNode;
};

function getRoleLabel(role: UserRole) {
  switch (role) {
    case "customer":
      return "Customer";
    case "worker":
      return "Service Provider";
    case "admin":
      return "Administrator";
    case "super_admin":
      return "Super Administrator";
  }
}

export function DashboardNavbar({
  role,
  currentPage,
  firstName = "",
  lastName = "",
  avatarUrl = null,
  supportHref = "/dashboard/support",
  onMenuClick,
  showMenuButton = true,
  showMobileBottomTabs = true,
  children,
}: DashboardNavbarProps) {
  const router = useRouter();

  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // const showWorkerMobileActions = role === "worker" && !showMobileBottomTabs;
  const showMobileActions =
    hasMounted &&
    (role === "worker" || role === "customer") &&
    !showMobileBottomTabs;

  // const accountHref =
  //   role === "worker"
  //     ? "/dashboard/worker/account"
  //     : "/dashboard/customer/account";

  const accountHref =
    role === "worker"
      ? "/dashboard/worker/account"
      : role === "customer"
        ? "/dashboard/customer/account"
        : "/dashboard/profile";

  const showHomepageShortcut =
    hasMounted &&
    (role === "worker" || role === "customer") &&
    showMobileBottomTabs;

  const fullName = `${firstName} ${lastName}`.trim();

  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        {/* Mobile navigation controls */}
        {/* Mobile navigation controls */}
        {showMobileActions ? (
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Go back"
            >
              <ArrowLeft className="size-6" />
            </button>

            <Link
              href={accountHref}
              className="flex size-8 items-center justify-center overflow-hidden rounded-full border border-border bg-card text-sm font-semibold text-foreground transition-all hover:border-primary/50 hover:ring-2 hover:ring-primary/10"
              aria-label="Go to account"
            >
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={fullName || "Profile"}
                  width={40}
                  height={40}
                  sizes="40px"
                  className="size-full object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center bg-muted">
                  {initials || <UserRound className="size-5" />}
                </span>
              )}
            </Link>
          </div>
        ) : (
          showMenuButton && (
            <button
              type="button"
              onClick={onMenuClick}
              className="rounded-xl border border-border bg-card p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="size-5" />
            </button>
          )
        )}

        <div className="flex min-w-0 items-center gap-2">
          {showHomepageShortcut && (
            <Link
              href="/"
              aria-label="Go to public homepage"
              title="Go to homepage"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-emerald-800 text-white transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary sm:hidden"
            >
              <Home className="size-4" />
            </Link>
          )}

          <div className="min-w-0">
            <p className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground sm:block">
              {getRoleLabel(role)} workspace
            </p>

            <h1 className="truncate text-base font-bold text-foreground sm:mt-0.5 sm:text-base">
              {currentPage}
            </h1>
          </div>
        </div>
      </div>

      <div className="ml-3 flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Support is always accessible */}
        <Link
          href={supportHref}
          aria-label="Get support"
          title="Get support"
          className="flex size-10 items-center justify-center text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
        >
          <BotMessageSquareIcon className="size-6" />
        </Link>

        {/* Workers access notifications through mobile bottom navigation */}

        {/* <div
          className={
            (role === "worker" || role === "customer") && hasMounted
              ? "hidden lg:flex"
              : "flex"
          }
        >
          <NotificationBell />
        </div> */}

        <div
          className={
            (role === "worker" || role === "customer") &&
            hasMounted &&
            showMobileBottomTabs
              ? "hidden lg:flex"
              : "flex"
          }
        >
          <NotificationBell />
        </div>

        <div className="hidden h-8 w-px bg-border sm:block" />

        {children}
      </div>
    </header>
  );
}
