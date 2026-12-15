import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BriefcaseBusiness,
  Clock3,
  FileCheck,
  Images,
  MapPin,
  Phone,
  Settings,
  ShieldCheck,
  Star,
  UserRound,
  WalletCards,
  Pencil,
} from "lucide-react";
import Image from "next/image";
import { requireRole } from "@/lib/auth/require-role";

const accountSections = [
  {
    title: "Profile",
    description: "Your personal and account information.",
    links: [
      {
        label: "Personal Information",
        description:
          "Update your name, profile picture and personal information.",
        href: "/dashboard/worker/personal-information",
        icon: UserRound,
      },
      {
        label: "Account Settings",
        description: "Manage your account preferences.",
        href: "/dashboard/worker/settings",
        icon: Settings,
      },
    ],
  },
  {
    title: "My Business",
    description: "Manage your services and professional presence.",
    links: [
      {
        label: "Service Categories",
        description: "Choose the services you provide.",
        href: "/dashboard/worker/categories",
        icon: BriefcaseBusiness,
      },
      {
        label: "Service Areas",
        description: "Manage the locations where you work.",
        href: "/dashboard/worker/service-areas",
        icon: MapPin,
      },
      {
        label: "Availability",
        description: "Manage your working availability.",
        href: "/dashboard/worker/availability",
        icon: Clock3,
      },
      {
        label: "Portfolio",
        description: "Show customers examples of your work.",
        href: "/dashboard/worker/portfolio",
        icon: Images,
      },
      {
        label: "My Reviews",
        description: "See feedback customers have given you.",
        href: "/dashboard/worker/reviews",
        icon: Star,
      },
    ],
  },
  {
    title: "Verification",
    description: "Manage your provider verification requirements.",
    links: [
      {
        label: "Verification Application",
        description: "View your application and its progress.",
        href: "/dashboard/worker/application",
        icon: ShieldCheck,
      },
      {
        label: "Verification Documents",
        description: "Submit or manage your required documents.",
        href: "/dashboard/worker/documents",
        icon: FileCheck,
      },
      {
        label: "Phone Verification",
        description: "Verify your phone number.",
        href: "/dashboard/worker/phone-verification",
        icon: Phone,
      },
    ],
  },
  {
    title: "Finance & Support",
    description: "Manage payments and get assistance.",
    links: [
      {
        label: "Payout Account",
        description: "Manage where your earnings are paid.",
        href: "/dashboard/worker/payout-account",
        icon: WalletCards,
      },
      {
        label: "Disputes",
        description: "View and manage your dispute cases.",
        href: "/dashboard/disputes",
        icon: AlertCircle,
      },
    ],
  },
];

export default async function WorkerAccountPage() {
  const { user, profile } = await requireRole(["worker"]);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Page heading */}

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          {/* Worker avatar */}
          <div className="relative flex size-20 shrink-0 items-center justify-center self-center overflow-hidden rounded-2xl bg-linear-to-br from-emerald-700 to-emerald-950 text-xl font-bold text-white ring-4 ring-emerald-500/10 sm:self-auto">
            {profile.avatar_url ? (
              <Image
                src={profile.avatar_url}
                alt={`${profile.first_name} ${profile.last_name}`}
                fill
                unoptimized
                sizes="80px"
                className="object-cover"
              />
            ) : (
              [profile.first_name, profile.last_name]
                .filter(Boolean)
                .map((name) => name.charAt(0).toUpperCase())
                .join("") || "U"
            )}
          </div>

          {/* Worker information */}
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <div className="flex flex-col items-center gap-1 sm:items-start">
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {[profile.first_name, profile.last_name]
                  .filter(Boolean)
                  .join(" ") || "Service Provider"}
              </h1>

              <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Service Provider
              </span>
            </div>

            <div className="mt-3 flex flex-col items-center gap-1.5 text-sm text-muted-foreground sm:items-start">
              <p className="break-all">{user.email || "No email available"}</p>
              <p>{profile.phone || "No phone number added"}</p>
            </div>
          </div>

          {/* Personal information navigation */}
          <Link
            href="/dashboard/worker/personal-information"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/5 hover:text-primary"
          >
            <Pencil className="size-4" />
            Edit personal information
          </Link>
        </div>
      </section>

      {/* Account navigation */}
      <div>
        {accountSections.map((section) => (
          <section key={section.title} className="py-6">
            <div className="mb-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                {section.title}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {section.description}
              </p>
            </div>

            <div>
              {section.links.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center gap-3 py-4 transition-colors hover:bg-muted/40"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground transition-colors group-hover:bg-emerald-50 group-hover:text-emerald-700 dark:group-hover:bg-emerald-500/10 dark:group-hover:text-emerald-300">
                      <Icon className="size-5" strokeWidth={1.8} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-foreground">
                        {item.label}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                        {item.description}
                      </span>
                    </span>

                    {/* <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400" /> */}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
