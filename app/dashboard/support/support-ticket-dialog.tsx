"use client";

import { ArrowUpRight, MessageSquare, PlusCircle } from "lucide-react";

import { createSupportTicket } from "./actions";

import { Button } from "@/components/ui/button";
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

export function SupportTicketDialog() {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button className="h-10 gap-2 shadow-sm">
            <PlusCircle className="h-4 w-4" />
            Create support ticket
          </Button>
        }
      />

      <DialogContent className="max-h-[90vh] overflow-y-auto border-border bg-card p-0 sm:max-w-lg">
        <DialogHeader className="border-b border-border bg-muted/30 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MessageSquare className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <DialogTitle className="text-lg">How can we help?</DialogTitle>
              <DialogDescription className="mt-1">
                Tell us what you need assistance with.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form action={createSupportTicket} className="space-y-5 p-5 sm:p-6">
          <div className="space-y-2">
            <label
              htmlFor="category"
              className="text-sm font-medium text-foreground"
            >
              Support category
            </label>

            <select
              id="category"
              name="category"
              required
              defaultValue="technical"
              className="flex h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="account">Account</option>
              <option value="payments">Payments</option>
              <option value="jobs">Jobs</option>
              <option value="worker">Worker support</option>
              <option value="customer">Customer support</option>
              <option value="technical">Technical issue</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="subject"
              className="text-sm font-medium text-foreground"
            >
              Subject
            </label>

            <input
              id="subject"
              name="subject"
              required
              minLength={5}
              maxLength={150}
              placeholder="Briefly describe your issue"
              className="flex h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="description"
              className="text-sm font-medium text-foreground"
            >
              Describe your issue
            </label>

            <textarea
              id="description"
              name="description"
              required
              minLength={20}
              maxLength={5000}
              rows={5}
              placeholder="Explain what happened and how we can help..."
              className="w-full resize-y rounded-lg border border-input bg-background px-3 py-3 text-sm text-foreground shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
            />

            <p className="text-xs text-muted-foreground">
              Please provide at least 20 characters.
            </p>
          </div>

          <DialogFooter className="flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <DialogClose
              render={
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              }
            />

            <Button type="submit" className="gap-2">
              Submit support request
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
