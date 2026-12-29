"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  ChevronRight,
  EllipsisVertical,
  GripVertical,
  LogOut,
  Settings,
  UserRound,
} from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { ThemeSelector } from "@/components/theme/theme-selector";

type UserRole = "customer" | "worker" | "admin" | "super_admin";

interface AccountDropdownProps {
  role: UserRole;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
}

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
    default:
      return "Account";
  }
}

export function AccountDropdown({
  role,
  firstName,
  lastName,
  avatarUrl,
}: AccountDropdownProps) {
  const router = useRouter();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileHref =
    role === "customer"
      ? "/dashboard/customer/profile"
      : role === "worker"
        ? "/dashboard/worker/profile"
        : "/dashboard/admin/profile";

  const settingsHref =
    role === "customer"
      ? "/dashboard/customer/settings"
      : role === "worker"
        ? "/dashboard/worker/settings"
        : role === "admin" || role === "super_admin"
          ? "/dashboard/admin/settings"
          : profileHref;

  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  const fullName = `${firstName} ${lastName}`.trim();

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        console.error("Logout failed");
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const ProfileAvatar = () => (
    <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-sm font-semibold text-foreground">
      {avatarUrl ? (
        <Image
          src={avatarUrl}
          alt={fullName || "Profile"}
          width={36}
          height={36}
          sizes="36px"
          className="size-full object-cover"
        />
      ) : (
        initials || <UserRound className="size-4" />
      )}
    </div>
  );

  const AccountHeader = () => (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-base font-semibold text-foreground">
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt={fullName || "Profile"}
            width={48}
            height={48}
            sizes="48px"
            className="size-full object-cover"
          />
        ) : (
          initials || <UserRound className="size-5" />
        )}
      </div>

      <div className="min-w-0 text-left">
        <p className="truncate text-sm font-semibold text-foreground">
          {fullName || "Your Account"}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {getRoleLabel(role)}
        </p>
      </div>
    </div>
  );

  const AccountLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="space-y-1">
      <Link
        href={profileHref}
        onClick={onNavigate}
        className="group flex items-center justify-between rounded-lg px-3 py-2 transition-colors hover:bg-muted"
      >
        <div className="flex items-center gap-3">
          <UserRound className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
          <div>
            <p className="text-sm text-foreground">My Profile</p>
          </div>
        </div>

        <ChevronRight className="size-4 text-muted-foreground" />
      </Link>

      <Link
        href={settingsHref}
        onClick={onNavigate}
        className="group flex items-center justify-between rounded-lg px-3 py-2 transition-colors hover:bg-muted"
      >
        <div className="flex items-center gap-3">
          <Settings className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
          <div>
            <p className="text-sm text-foreground">Settings</p>
          </div>
        </div>

        <ChevronRight className="size-4 text-muted-foreground" />
      </Link>
    </div>
  );

  const LogoutAction = ({ onClick }: { onClick?: () => void }) => (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors hover:bg-destructive/10"
    >
      <LogOut className="size-4 text-destructive" />
      <span className="text-sm font-medium text-destructive">Log out</span>
    </button>
  );

  return (
    <>
      {/* Desktop profile popover */}
      <div className="hidden sm:block">
        <Popover>
          <PopoverTrigger className="flex items-center justify-center rounded-full outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            <ProfileAvatar />
          </PopoverTrigger>

          <PopoverContent
            align="end"
            sideOffset={10}
            className="w-72 border-border bg-popover p-2 shadow-xl"
          >
            <PopoverHeader className="border-b border-border px-3 py-3">
              <PopoverTitle>
                <AccountHeader />
              </PopoverTitle>
            </PopoverHeader>

            <div className="space-y-2 py-2">
              <AccountLinks />

              <div className="border-t border-border pt-2">
                <ThemeSelector showLabel />
              </div>

              <div className="border-t border-border pt-2">
                <LogoutAction onClick={() => setLogoutDialogOpen(true)} />
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Mobile profile drawer */}
      <div
        className={`sm:hidden ${role === "customer" || role === "worker" ? "hidden" : ""}`}
      >
        <Drawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          swipeDirection="left"
        >
          <DrawerTrigger className="flex items-center justify-center rounded-full outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-sm font-semibold text-foreground">
              {typeof avatarUrl === "string" &&
              (avatarUrl.startsWith("https://") ||
                avatarUrl.startsWith("http://") ||
                avatarUrl.startsWith("/")) ? (
                <Image
                  src={avatarUrl}
                  alt={fullName || "Profile"}
                  width={36}
                  height={36}
                  unoptimized
                  className="size-full object-cover"
                />
              ) : (
                initials || "U"
              )}
            </div>
          </DrawerTrigger>

          <DrawerContent>
            <DrawerHeader className="border-b border-border px-5 pb-4 text-left">
              <DrawerTitle className="sr-only">Account menu</DrawerTitle>

              <DrawerDescription className="sr-only">
                Manage your profile, settings, appearance, and account.
              </DrawerDescription>

              <AccountHeader />
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-2">
              <AccountLinks onNavigate={() => setDrawerOpen(false)} />

              <div className="border-t border-border pt-3">
                <ThemeSelector showLabel />
              </div>

              {/* <div className="border-t border-border pt-3">
                <LogoutAction
                  onClick={() => {
                    setDrawerOpen(false);
                    setLogoutDialogOpen(true);
                  }}
                />
              </div> */}
            </div>

            <div className="border-t border-border p-4">
              <LogoutAction
                onClick={() => {
                  setDrawerOpen(false);
                  setLogoutDialogOpen(true);
                }}
              />
            </div>
          </DrawerContent>
        </Drawer>
      </div>

      {/* Shared logout confirmation dialog */}
      <Dialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <DialogContent className=" sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Log out of your account?</DialogTitle>
            <DialogDescription>
              Are you sure you want to log out? You will need to sign in again
              to access your account.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>

            <Button
              variant="destructive"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? "Logging out..." : "Yes, log out"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
