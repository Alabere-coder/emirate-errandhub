import Link from "next/link";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  FileText,
  ReceiptText,
} from "lucide-react";

import { requireRole } from "@/lib/auth/require-role";
import { getCurrentUser } from "@/lib/auth/get-user";
import { createClient } from "@/lib/supabase/server";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import RefundRequestDialog from "../refund-request-dialog";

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

type PaymentTransaction = {
  id: string;
  payment_id: string;
  transaction_type: string;
  amount: number;
  currency: string;
  status: string;
  provider: string | null;
  provider_reference: string | null;
  verified_at: string | null;
  created_at: string;
};

type ExistingRefund = {
  transaction_id: string;
  amount: number;
  status: string;
};

function formatAmount(amount: number, currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: currency || "NGN",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date: string | null) {
  if (!date) return "Not available";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

function statusVariant(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
    case "successful":
    case "processed":
      return "default" as const;
    case "pending":
    case "requested":
    case "under_review":
    case "approved":
    case "processing":
      return "secondary" as const;
    case "failed":
    case "rejected":
      return "destructive" as const;
    default:
      return "outline" as const;
  }
}

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

const reservedRefundStatuses = [
  "requested",
  "under_review",
  "approved",
  "processing",
  "processed",
];

export default async function CustomerPaymentDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(["customer"]);

  const currentUser = await getCurrentUser();

  if (!currentUser) {
    throw new Error("Unable to load your account.");
  }

  const { id } = await params;

  const supabase = await createClient();

  // Always scope the payment to the authenticated customer.
  const { data: paymentData, error: paymentError } = await supabase
    .from("payments")
    .select(
      "id, job_id, amount, currency, payment_method, status, provider, provider_reference, paid_at, created_at",
    )
    .eq("id", id)
    .eq("customer_id", currentUser.user.id)
    .maybeSingle();

  if (paymentError) {
    console.error("Failed to load payment:", paymentError);
    throw new Error("Unable to load payment details.");
  }

  if (!paymentData) {
    return (
      <div className="mx-auto max-w-2xl py-12">
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-center">
            <ReceiptText className="mb-4 h-10 w-10 text-muted-foreground" />
            <h1 className="text-xl font-semibold">Payment not found</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              This payment does not exist or you do not have permission to view
              it.
            </p>
            <Link
              href="/dashboard/customer/payments"
              className="mt-5 text-sm font-medium text-primary hover:underline"
            >
              Return to payment history
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const payment = paymentData as Payment;

  const { data: transactionData, error: transactionError } = await supabase
    .from("payment_transactions")
    .select(
      "id, payment_id, transaction_type, amount, currency, status, provider, provider_reference, verified_at, created_at",
    )
    .eq("payment_id", payment.id)
    .order("created_at", { ascending: false });

  if (transactionError) {
    console.error("Failed to load payment transactions:", transactionError);
    throw new Error("Unable to load transaction details.");
  }

  const transactions = (transactionData ?? []) as PaymentTransaction[];

  const transactionIds = transactions.map((transaction) => transaction.id);

  let existingRefunds: ExistingRefund[] = [];

  if (transactionIds.length > 0) {
    const { data: refundData, error: refundError } = await supabase
      .from("refunds")
      .select("transaction_id, amount, status")
      .in("transaction_id", transactionIds);

    if (refundError) {
      console.error("Failed to load refunds:", refundError);
      throw new Error("Unable to load refund details.");
    }

    existingRefunds = (refundData ?? []).map((refund) => ({
      transaction_id: refund.transaction_id,
      amount: Number(refund.amount),
      status: refund.status,
    }));
  }

  const paymentStatus = payment.status.toLowerCase();

  const { data: jobData, error: jobError } = await supabase
    .from("jobs")
    .select("id, request_id")
    .eq("id", payment.job_id)
    .eq("customer_id", currentUser.user.id)
    .maybeSingle();

  if (jobError) {
    console.error("Failed to load associated job:", jobError);
    throw new Error("Unable to load associated job details.");
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-primary">
                <ReceiptText className="h-4 w-4" />
                Payment details
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Payment amount</p>
                <h1 className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                  {formatAmount(Number(payment.amount), payment.currency)}
                </h1>
              </div>

              <p className="text-sm text-muted-foreground">
                Job reference: {payment.job_id}
              </p>
            </div>

            <Badge
              variant={statusVariant(payment.status)}
              className="w-fit capitalize"
            >
              {formatStatus(payment.status)}
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CreditCard className="h-5 w-5 text-primary" />
              Payment information
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex justify-between gap-4">
              <span className="text-sm text-muted-foreground">
                Payment provider
              </span>
              <span className="text-right text-sm font-medium capitalize">
                {payment.provider ?? "Not available"}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-sm text-muted-foreground">
                Payment method
              </span>
              <span className="text-right text-sm font-medium capitalize">
                {payment.payment_method
                  ? formatStatus(payment.payment_method)
                  : "Not available"}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-sm text-muted-foreground">
                Payment date
              </span>
              <span className="text-right text-sm font-medium">
                {formatDate(payment.paid_at ?? payment.created_at)}
              </span>
            </div>

            <div className="border-t border-border pt-4">
              <p className="mb-1 text-sm text-muted-foreground">
                Payment reference
              </p>
              <p className="break-all font-mono text-xs">
                {payment.provider_reference ?? "Not available"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BriefcaseBusiness className="h-5 w-5 text-primary" />
              Associated job
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Job reference</p>
              <p className="mt-1 break-all text-sm font-medium">
                {payment.job_id}
              </p>
            </div>

            {jobData?.request_id ? (
              <Link
                href={`/dashboard/customer/requests/${jobData.request_id}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                View job details
                <ArrowLeft className="h-4 w-4 rotate-180" />
              </Link>
            ) : (
              <Link
                href="/dashboard/customer/jobs"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                View my jobs
                <ArrowLeft className="h-4 w-4 rotate-180" />
              </Link>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ReceiptText className="h-5 w-5 text-primary" />
            Transaction history
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Individual charges and other transactions associated with this
            payment.
          </p>
        </CardHeader>

        <CardContent>
          {transactions.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <ReceiptText className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
              <p className="font-medium">No transaction details available</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Transaction records will appear here when available.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map((transaction) => {
                const transactionRefunds = existingRefunds.filter(
                  (refund) => refund.transaction_id === transaction.id,
                );

                const reservedRefundAmount = transactionRefunds
                  .filter((refund) =>
                    reservedRefundStatuses.includes(
                      refund.status.toLowerCase(),
                    ),
                  )
                  .reduce((total, refund) => total + refund.amount, 0);

                const remainingRefundableAmount = Math.max(
                  0,
                  Number(transaction.amount) - reservedRefundAmount,
                );

                const canRequestRefund =
                  transaction.transaction_type === "charge" &&
                  transaction.status === "successful" &&
                  transaction.provider === "paystack" &&
                  transaction.verified_at !== null &&
                  remainingRefundableAmount > 0;

                return (
                  <div
                    key={transaction.id}
                    className="rounded-xl border border-border bg-muted/20 p-4 sm:p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <p className="font-semibold capitalize">
                          {formatStatus(transaction.transaction_type)}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {formatDate(transaction.created_at)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <p className="font-semibold tabular-nums">
                          {formatAmount(
                            Number(transaction.amount),
                            transaction.currency,
                          )}
                        </p>

                        <Badge
                          variant={statusVariant(transaction.status)}
                          className="capitalize"
                        >
                          {formatStatus(transaction.status)}
                        </Badge>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Transaction reference
                        </p>
                        <p className="mt-1 break-all font-mono text-xs">
                          {transaction.provider_reference ?? "Not available"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Verification date
                        </p>
                        <p className="mt-1 text-sm">
                          {formatDate(transaction.verified_at)}
                        </p>
                      </div>
                    </div>

                    {transactionRefunds.length > 0 && (
                      <div className="mt-4 space-y-2 border-t border-border pt-4">
                        <p className="text-sm font-medium">Refund activity</p>

                        {transactionRefunds.map((refund, index) => (
                          <div
                            key={`${refund.transaction_id}-${index}`}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-background p-3"
                          >
                            <div>
                              <p className="text-sm font-medium">
                                {formatAmount(
                                  refund.amount,
                                  transaction.currency,
                                )}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Refund request
                              </p>
                            </div>

                            <Badge
                              variant={statusVariant(refund.status)}
                              className="capitalize"
                            >
                              {formatStatus(refund.status)}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    )}

                    {canRequestRefund && (
                      <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-medium">Need a refund?</p>
                          <p className="text-xs text-muted-foreground">
                            Remaining refundable amount:{" "}
                            {formatAmount(
                              remainingRefundableAmount,
                              transaction.currency,
                            )}
                          </p>
                        </div>

                        <RefundRequestDialog
                          paymentId={payment.id}
                          transactionId={transaction.id}
                          transactionAmount={remainingRefundableAmount}
                          currency={transaction.currency}
                        />
                      </div>
                    )}

                    {!canRequestRefund &&
                      transaction.status === "successful" &&
                      transaction.verified_at !== null &&
                      reservedRefundAmount > 0 && (
                        <p className="mt-4 border-t border-border pt-4 text-sm text-muted-foreground">
                          {remainingRefundableAmount > 0
                            ? `Remaining refundable amount: ${formatAmount(
                                remainingRefundableAmount,
                                transaction.currency,
                              )}`
                            : "The full transaction amount is already reserved for refund."}
                        </p>
                      )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {paymentStatus === "successful" && (
        <Card className="border-border shadow-sm">
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">Having a problem with this job?</p>
              <p className="text-sm text-muted-foreground">
                You can open a dispute if you have a concern about the service.
              </p>
            </div>

            <Link
              href={`/dashboard/disputes/new?jobId=${encodeURIComponent(
                payment.job_id,
              )}`}
              className="inline-flex w-fit items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <FileText className="h-4 w-4" />
              Open a dispute
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
