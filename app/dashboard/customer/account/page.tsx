import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import {
  ChevronRight,
  CreditCard,
  Headset,
  Heart,
  MapPin,
  Settings2,
  ShieldAlert,
} from "lucide-react";

import { requireRole } from "@/lib/auth/require-role";
import { ThemeSelector } from "@/components/theme/theme-selector";

import { Card, CardContent } from "@/components/ui/card";

import { AccountLogoutButton } from "@/components/dashboard/account-logout-button";

const accountSections = [
  {
    title: "My Activities",

    items: [
      {
        title: "Favourites",
        description: "Saved service providers.",
        href: "/dashboard/customer/favorites",
        icon: Heart,
        iconClass: "bg-primary-foreground text-primary ",
      },
      {
        title: "Payment History",
        description: "Payment records.",
        href: "/dashboard/customer/payments",
        icon: CreditCard,
        iconClass: "bg-primary-foreground text-primary ",
      },
      {
        title: "Addresses",
        description: "Delivery addresses.",
        href: "/dashboard/customer/addresses",
        icon: MapPin,
        iconClass: "bg-primary-foreground text-primary ",
      },
      {
        title: "Disputes",
        description: "Manage service disputes.",
        href: "/dashboard/disputes",
        icon: ShieldAlert,
        iconClass: "bg-primary-foreground text-primary",
      },
    ],
  },
  {
    title: "Preferences & Support",

    items: [
      {
        title: "Help & Support",

        href: "/dashboard/support",
        icon: Headset,
        iconClass: "bg-primary-foreground text-primary ",
      },
      {
        title: "Settings",
        description: "Account and security preferences.",
        href: "/dashboard/customer/settings",
        icon: Settings2,
        iconClass: "bg-primary-foreground text-primary ",
      },
    ],
  },
];

export default async function CustomerAccountPage() {
  await requireRole(["customer"]);

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("first_name, last_name, phone, avatar_url")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null };

  const fullName =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    "Customer";

  const initials =
    [profile?.first_name, profile?.last_name]
      .filter(Boolean)
      .map((name) => name?.charAt(0))
      .join("")
      .toUpperCase() || "C";

  const avatarUrl = profile?.avatar_url
    ? profile.avatar_url.startsWith("http://") ||
      profile.avatar_url.startsWith("https://")
      ? profile.avatar_url
      : supabase.storage
          .from("avatars")
          .getPublicUrl(profile.avatar_url.replace(/^\/+/, "")).data.publicUrl
    : null;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-7 pb-6">
      {/* Page heading */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Account
        </h1>

        <p className="max-w-xl text-sm leading-6 text-muted-foreground">
          Manage your profile, activity and account preferences.
        </p>
      </div>

      {/* Profile */}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground">Profile</h2>

        <Link
          href="/dashboard/customer/profile"
          className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <Card className="rounded-xl border-border/70 bg-card shadow-sm transition-all duration-200 group-hover:border-primary/30 group-hover:shadow-md">
            <CardContent className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
              <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-base font-semibold text-foreground">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt={fullName}
                    width={56}
                    height={56}
                    sizes="56px"
                    className="size-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold">{fullName}</h3>

                {/* <p className="mt-1 truncate text-xs text-muted-foreground">
                  {profile?.phone || "No phone number added"}
                </p> */}
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {user?.email || "No email address available"}
                </p>

                <p className="mt-1 text-xs font-medium text-primary">
                  View and edit profile
                </p>
              </div>

              <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </CardContent>
          </Card>
        </Link>
      </section>

      {/* Account sections */}
      {accountSections.map((section) => (
        <section key={section.title} className="space-y-3">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-muted-foreground">
              {section.title}
            </h2>
          </div>

          <Card className="overflow-hidden rounded-xl border-border/70 bg-card shadow-sm">
            <CardContent className="p-0">
              {section.items.map((item, index) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center justify-between gap-3 px-4 py-4 outline-none transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 sm:gap-4"
                  >
                    <div className="flex items-center gap-2 sm:gap-4">
                      <div
                        className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${item.iconClass}`}
                      >
                        <Icon className="size-4" />
                      </div>
                      <h3 className="text-sm font-semibold">{item.title}</h3>
                    </div>

                    <div className="min-w-0 flex items-center gap-1">
                      <p className=" text-[11px] sm:test-xs leading-5 text-muted-foreground">
                        {item.description}
                      </p>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                    </div>
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        </section>
      ))}

      {/* Theme selector */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground">
          Appearance
        </h2>

        <Card className="rounded-xl border-border/70 bg-card shadow-sm">
          <CardContent className="flex items-center gap-3 px-4 sm:gap-4">
            <ThemeSelector showLabel />
          </CardContent>
        </Card>
      </section>

      {/* Logout */}
      <section className="space-y-3 border-t border-border pt-5">
        <p className="mb-3 text-xs text-muted-foreground">
          Finished using your account?
        </p>

        <AccountLogoutButton />
      </section>
    </div>
  );
}
