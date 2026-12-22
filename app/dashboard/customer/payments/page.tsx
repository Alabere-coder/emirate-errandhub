import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  ReceiptText,
  XCircle,
} from "lucide-react";

import { requireRole } from "@/lib/auth/require-role";
import { getCurrentUser } from "@/lib/auth/get-user";
import { createClient } from "@/lib/supabase/server";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

type Payment = {
  id: string;
  job_id: string;
  amount: number;
  currency: string;
  payment_method: string | null;
  status: string;
  provider: string | null;
  provider_reference: string | null;
  paid_at: string | null;
  created_at: string;
};

function formatAmount(amount: number, currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: currency || "NGN",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date: string | null) {
  if (!date) return "Date unavailable";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

function statusVariant(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
    case "successful":
      return "default" as const;
    case "pending":
      return "secondary" as const;
    case "failed":
      return "destructive" as const;
    default:
      return "outline" as const;
  }
}

function getStatusIcon(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
    case "successful":
      return CheckCircle2;
    case "pending":
      return Clock3;
    case "failed":
      return XCircle;
    default:
      return CreditCard;
  }
}

export default async function CustomerPaymentHistoryPage() {
  await requireRole(["customer"]);

  const currentUser = await getCurrentUser();

  if (!currentUser) {
    throw new Error("Unable to load your account.");
  }

  const supabase = await createClient();

  const { data: paymentData, error } = await supabase
    .from("payments")
    .select(
      "id, job_id, amount, currency, payment_method, status, provider, provider_reference, paid_at, created_at",
    )
    .eq("customer_id", currentUser.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load payment history:", error);
    throw new Error("Unable to load your payment history.");
  }

  const payments = (paymentData ?? []) as Payment[];

  const successfulPayments = payments.filter((payment) =>
    ["paid", "successful"].includes(payment.status.toLowerCase()),
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status.toLowerCase() === "pending",
  );

  const failedPayments = payments.filter(
    (payment) => payment.status.toLowerCase() === "failed",
  );

  const successfulAmount = successfulPayments.reduce(
    (total, payment) => total + Number(payment.amount),
    0,
  );

  const currency = payments[0]?.currency || "NGN";

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Payment History
            </h1>

            <p className="max-w-lg text-sm text-muted-foreground">
              View your payments and track transactions made for your jobs.
            </p>
          </div>

          <div className="max-sm:hidden flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ReceiptText className="h-7 w-7" />
          </div>
        </div>
      </div>

      <div className="max-sm:hidden grid gap-3 grid-cols-4 xl:grid-cols-4">
        <Card className="border-border shadow-sm">
          <CardContent className="flex flex-col items-center justify-center gap-3 px-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CreditCard className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xl text-center font-bold tabular-nums">
                {payments.length}
              </p>
              <p className="text-xs text-center text-muted-foreground">
                Total payments
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardContent className="flex flex-col items-center justify-center gap-3 px-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xl text-center font-bold tabular-nums">
                {successfulPayments.length}
              </p>
              <p className="text-xs text-center text-muted-foreground">
                Successful
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardContent className="flex flex-col items-center justify-center gap-3 px-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Clock3 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xl text-center font-bold tabular-nums">
                {pendingPayments.length}
              </p>
              <p className="text-[11px text-center  text-muted-foreground">
                Pending
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardContent className="flex flex-col items-center justify-center gap-3 px-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-400">
              <XCircle className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xl text-center font-bold tabular-nums">
                {failedPayments.length}
              </p>
              <p className="text-xs text-center text-muted-foreground">
                Failed
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {successfulPayments.length > 0 && (
        <Card className="border-border shadow-sm">
          <CardContent className="flex flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Total successful payment records
              </p>
              <p className="text-xl font-bold tracking-tight tabular-nums">
                {formatAmount(successfulAmount, currency)}
              </p>
            </div>
            <Badge variant="default" className="w-fit">
              {successfulPayments.length} successful
            </Badge>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Recent payments</h2>
            <p className="text-sm text-muted-foreground">
              Select a payment to view its complete details.
            </p>
          </div>
          <span className="text-xs text-muted-foreground">
            {payments.length} records
          </span>
        </div>

        {payments.length === 0 ? (
          <Card className="border-border shadow-sm">
            <CardContent className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
                <ReceiptText className="h-8 w-8 text-muted-foreground" />
              </div>

              <h3 className="text-lg font-semibold">No payments yet</h3>

              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Payments for your jobs will appear here when you make them.
              </p>

              <Link
                href="/dashboard/customer/jobs"
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                View my jobs
                <ArrowRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {payments.map((payment) => {
              const StatusIcon = getStatusIcon(payment.status);

              return (
                <Link
                  key={payment.id}
                  href={`/dashboard/customer/payments/${payment.id}`}
                  className="group block rounded-xl border border-border bg-card p-4 shadow-sm transition-all hover:border-primary/40 hover:shadow-md sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <CreditCard className="h-5 w-5" />
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold">Job payment</p>
                        <p className="truncate text-xs text-muted-foreground">
                          Job reference: {payment.job_id}
                        </p>
                      </div>
                    </div>

                    <Badge
                      variant={statusVariant(payment.status)}
                      className="shrink-0 capitalize"
                    >
                      <StatusIcon className="mr-1 h-3 w-3" />
                      {payment.status.replaceAll("_", " ")}
                    </Badge>
                  </div>

                  <div className="mt-5 flex items-end justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        Payment amount
                      </p>
                      <p className="text-xl font-bold tracking-tight tabular-nums">
                        {formatAmount(Number(payment.amount), payment.currency)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {payment.provider
                          ? payment.provider
                              .replaceAll("_", " ")
                              .replace(/\b\w/g, (letter) =>
                                letter.toUpperCase(),
                              )
                          : "Payment provider unavailable"}{" "}
                        · {formatDate(payment.paid_at ?? payment.created_at)}
                      </p>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary transition-transform group-hover:translate-x-1">
                      Details
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
