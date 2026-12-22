"use client";

import { ReceiptText } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import RefundRequestForm from "./refund-request-form";

type RefundRequestDialogProps = {
  paymentId: string;
  transactionId: string;
  transactionAmount: number;
  currency: string;
};

export default function RefundRequestDialog({
  paymentId,
  transactionId,
  transactionAmount,
  currency,
}: RefundRequestDialogProps) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button type="button" variant="outline" size="sm">
            <ReceiptText className="mr-2 h-4 w-4" />
            Request Refund
          </Button>
        }
      />

      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Request a Refund</DialogTitle>
          <DialogDescription>
            Enter the amount you would like refunded and explain why you are
            requesting a refund. Your request will be reviewed by our team.
          </DialogDescription>
        </DialogHeader>

        <RefundRequestForm
          paymentId={paymentId}
          transactionId={transactionId}
          transactionAmount={transactionAmount}
          currency={currency}
        />
      </DialogContent>
    </Dialog>
  );
}
