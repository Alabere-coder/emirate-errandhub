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
} from "lucide-react";

const accountSections = [
  {
    title: "Profile",
    description: "Your personal and account information.",
    links: [
      {
        label: "My Profile",
        description: "Update your profile and professional details.",
        href: "/dashboard/worker/profile",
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

export default function WorkerAccountPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Page heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="mx-auto flex size-16 shrink-0 items-center justify-center rounded-2xl border border-border bg-card text-primary shadow-sm sm:mx-0">
          <UserRound className="size-8" strokeWidth={1.8} />
        </div>

        <div className="min-w-0 text-center sm:text-left">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Account
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Manage your profile, business information, verification and account
            preferences from one place.
          </p>
        </div>
      </section>

      {/* Account navigation */}
      <div className="">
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

            <div className="">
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
