"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  LockKeyhole,
  Wallet,
  Tag,
  X,
  CheckCircle2,
} from "lucide-react";

import {
  initializeJobPayment,
  type JobPaymentOption,
  type JobPaymentSummary,
} from "@/lib/actions/payments";

import {
  applyJobDiscountCode,
  removeJobDiscountCode,
} from "@/lib/actions/discounts";

import { Button } from "@/components/ui/button";

type PayJobButtonProps = {
  jobId: string;
  paymentSummary: JobPaymentSummary;
};

const formatNaira = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount);

export function PayJobButton({ jobId, paymentSummary }: PayJobButtonProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [applyingDiscount, setApplyingDiscount] = useState(false);
  const [removingDiscount, setRemovingDiscount] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [discountError, setDiscountError] = useState<string | null>(null);
  const [discountMessage, setDiscountMessage] = useState<string | null>(null);
  const [discountInput, setDiscountInput] = useState("");

  const amountAlreadyPaid = paymentSummary.amountAlreadyPaid ?? 0;
  const remainingAmount = paymentSummary.remainingAmount ?? 0;

  const depositAmount =
    paymentSummary.depositAmount ??
    (paymentSummary.totalAmount ?? paymentSummary.originalAmount ?? 0) * 0.4;

  const originalAmount =
    paymentSummary.originalAmount ?? paymentSummary.totalAmount ?? 0;

  const totalAmount = paymentSummary.totalAmount ?? originalAmount;
  const discountAmount = paymentSummary.discountAmount ?? 0;
  const discountCode = paymentSummary.discountCode;

  const hasDiscount = discountAmount > 0;

  const depositDue = Math.max(0, depositAmount - amountAlreadyPaid);

  const [selectedOption, setSelectedOption] = useState<JobPaymentOption>(
    paymentSummary.paymentPlan === "deposit_balance"
      ? paymentSummary.depositPaid
        ? "balance"
        : "deposit"
      : "full",
  );

  useEffect(() => {
    if (hasDiscount) {
      setSelectedOption("full");
      return;
    }

    setSelectedOption(
      paymentSummary.paymentPlan === "deposit_balance"
        ? paymentSummary.depositPaid
          ? "balance"
          : "deposit"
        : "full",
    );
  }, [hasDiscount, paymentSummary.paymentPlan, paymentSummary.depositPaid]);

  const paymentOptions: {
    value: JobPaymentOption;
    label: string;
    description: string;
    amount: number;
  }[] = hasDiscount
    ? [
        {
          value: "full",
          label: "Pay in Full",
          description: "Pay the full discounted booking amount.",
          amount: remainingAmount,
        },
      ]
    : paymentSummary.paymentPlan === "deposit_balance" &&
        paymentSummary.depositPaid
      ? [
          {
            value: "balance",
            label: "Pay Remaining Balance",
            description: "Your required deposit has been paid.",
            amount: remainingAmount,
          },
        ]
      : paymentSummary.paymentPlan === "full" && amountAlreadyPaid > 0
        ? [
            {
              value: "full",
              label: "Pay in Full",
              description: "Pay the remaining job amount.",
              amount: remainingAmount,
            },
          ]
        : [
            {
              value: "deposit",
              label: "Pay 40% Deposit",
              description: "Pay 40% upfront and the remaining 60% later.",
              amount: depositDue,
            },
            {
              value: "full",
              label: "Pay in Full",
              description: "Settle the entire outstanding amount now.",
              amount: remainingAmount,
            },
          ];

  const selectedPayment = paymentOptions.find(
    (option) => option.value === selectedOption,
  );

  async function handleApplyDiscount() {
    if (applyingDiscount || removingDiscount || !discountInput.trim()) {
      return;
    }

    setApplyingDiscount(true);
    setDiscountError(null);
    setDiscountMessage(null);
    setError(null);

    try {
      const result = await applyJobDiscountCode(jobId, discountInput.trim());

      if (!result.success) {
        setDiscountError(result.error || "Unable to apply this discount code.");
        return;
      }

      setDiscountInput("");
      setDiscountMessage(
        `${result.code ?? "Discount code"} applied successfully.`,
      );

      router.refresh();
    } catch {
      setDiscountError(
        "Something went wrong while applying the discount code.",
      );
    } finally {
      setApplyingDiscount(false);
    }
  }

  async function handleRemoveDiscount() {
    if (removingDiscount || applyingDiscount) {
      return;
    }

    setRemovingDiscount(true);
    setDiscountError(null);
    setDiscountMessage(null);
    setError(null);

    try {
      const result = await removeJobDiscountCode(jobId);

      if (!result.success) {
        setDiscountError(result.error || "Unable to remove the discount code.");
        return;
      }

      setDiscountInput("");
      setDiscountMessage("Discount code removed successfully.");

      router.refresh();
    } catch {
      setDiscountError(
        "Something went wrong while removing the discount code.",
      );
    } finally {
      setRemovingDiscount(false);
    }
  }

  async function handlePayment() {
    if (loading || !selectedPayment || selectedPayment.amount <= 0) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await initializeJobPayment(jobId, selectedOption);

      if (result.error) {
        setError(result.error);
        return;
      }

      if (!result.authorizationUrl) {
        setError("Checkout could not be started. Please try again.");
        return;
      }

      window.location.assign(result.authorizationUrl);
    } catch {
      setError("Unable to start checkout. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (remainingAmount <= 0) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="font-semibold">Payment complete</p>
          <p className="mt-1 text-emerald-700/80 dark:text-emerald-300/80">
            No outstanding balance remains.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Discount code */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            <Tag className="h-4 w-4" />
          </div>

          <div>
            <h3 className="font-semibold text-foreground">
              Promotional discount
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Have a discount code? Apply it here.
            </p>
          </div>
        </div>

        {hasDiscount && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900 dark:bg-emerald-950/40">
            <div className="flex min-w-0 items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300" />

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                  {discountCode || "Discount applied"}
                </p>
                <p className="mt-0.5 text-xs text-emerald-700 dark:text-emerald-300">
                  You saved {formatNaira(discountAmount)}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRemoveDiscount}
              disabled={loading || applyingDiscount || removingDiscount}
              className="h-8 shrink-0 rounded-lg border-emerald-300 bg-background text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
            >
              {removingDiscount ? (
                <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
              ) : (
                <X className="mr-1 h-3.5 w-3.5" />
              )}
              Remove
            </Button>
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={discountInput}
            onChange={(event) => {
              setDiscountInput(event.target.value.toUpperCase());
              setDiscountError(null);
              setDiscountMessage(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handleApplyDiscount();
              }
            }}
            placeholder="Enter discount code"
            disabled={loading || applyingDiscount || removingDiscount}
            maxLength={40}
            className="h-11 py-2 min-w-0 flex-1 rounded-lg border border-input bg-background px-3.5 text-sm uppercase text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:border-emerald-500"
          />

          <Button
            type="button"
            onClick={handleApplyDiscount}
            disabled={
              loading ||
              applyingDiscount ||
              removingDiscount ||
              !discountInput.trim()
            }
            className="h-11 rounded-xl bg-emerald-700 px-5 text-white hover:bg-emerald-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {applyingDiscount ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Applying...
              </>
            ) : (
              "Apply code"
            )}
          </Button>
        </div>

        {discountError && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {discountError}
          </p>
        )}

        {discountMessage && (
          <p
            role="status"
            className="mt-3 flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {discountMessage}
          </p>
        )}
      </div>

      {/* Booking price breakdown */}
      <div className="rounded-2xl border border-border bg-muted/50 p-4 sm:p-5">
        <h3 className="mb-4 font-semibold text-foreground">Payment summary</h3>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between gap-3 text-muted-foreground">
            <span>Original booking amount</span>
            <span className="font-medium text-foreground">
              {formatNaira(originalAmount)}
            </span>
          </div>

          {hasDiscount && (
            <div className="flex justify-between gap-3 text-emerald-700 dark:text-emerald-300">
              <span>Discount{discountCode ? ` (${discountCode})` : ""}</span>
              <span className="font-semibold">
                -{formatNaira(discountAmount)}
              </span>
            </div>
          )}

          <div className="border-t border-border pt-3">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-foreground">
                Customer payable amount
              </span>
              <span className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                {formatNaira(totalAmount)}
              </span>
            </div>
          </div>

          {amountAlreadyPaid > 0 && (
            <>
              <div className="flex justify-between gap-3 text-muted-foreground">
                <span>Amount already paid</span>
                <span>{formatNaira(amountAlreadyPaid)}</span>
              </div>

              <div className="flex justify-between gap-3 font-semibold text-foreground">
                <span>Remaining balance</span>
                <span>{formatNaira(remainingAmount)}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Payment options */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          Choose a payment option
        </h3>

        {paymentOptions.map((option) => (
          <label
            key={option.value}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
              selectedOption === option.value
                ? "border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600/20 dark:border-emerald-500 dark:bg-emerald-950/30 dark:ring-emerald-500/20"
                : "border-border bg-card hover:border-emerald-300 dark:hover:border-emerald-800"
            }`}
          >
            <input
              type="radio"
              name={`payment-option-${jobId}`}
              value={option.value}
              checked={selectedOption === option.value}
              onChange={() => setSelectedOption(option.value)}
              disabled={loading || applyingDiscount || removingDiscount}
              className="mt-1 h-4 w-4 shrink-0 accent-emerald-600"
            />

            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-foreground">
                  {option.label}
                </span>

                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  {formatNaira(option.amount)}
                </span>
              </span>

              <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                {option.description}
              </span>
            </span>
          </label>
        ))}
      </div>

      {/* Paystack checkout */}
      <Button
        type="button"
        onClick={handlePayment}
        disabled={
          loading ||
          applyingDiscount ||
          removingDiscount ||
          !selectedPayment ||
          selectedPayment.amount <= 0
        }
        className="h-12 w-full rounded-xl bg-emerald-700 text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Preparing secure checkout...
          </>
        ) : (
          <>
            <Wallet className="mr-2 h-4 w-4" />
            Continue to Paystack
          </>
        )}
      </Button>

      <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <LockKeyhole className="h-3.5 w-3.5" />
        Secure checkout powered by Paystack
      </p>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={() => router.refresh()}
            className="mt-2 font-semibold underline underline-offset-4 transition hover:opacity-80"
          >
            Refresh
          </button>
        </div>
      )}
    </div>
  );
}
