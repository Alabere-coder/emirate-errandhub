"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function AccountLogoutButton() {
  const router = useRouter();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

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

  return (
    <>
      <button
        type="button"
        onClick={() => setLogoutDialogOpen(true)}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors hover:bg-destructive/10"
      >
        <LogOut className="size-4 text-destructive" />
        <span className="text-sm font-medium text-destructive">Log out</span>
      </button>

      <Dialog
        open={logoutDialogOpen}
        onOpenChange={(open) => {
          if (!loggingOut) setLogoutDialogOpen(open);
        }}
      >
        <DialogContent className="sm:max-w-sm border border-border">
          <DialogHeader>
            <DialogTitle className="text-center text-xl font-semibold ">
              Log out of your account?
            </DialogTitle>
            <DialogDescription className="text-center mt-4 sm:mt-6 text-base">
              Are you sure you want to log out? You will need to sign in again
              to access your account.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex-col-reverse gap-2 sm:flex-row bg-card">
            <DialogClose
              render={<Button variant="outline" disabled={loggingOut} />}
            >
              Cancel
            </DialogClose>

            <Button
              className="bg-red-600 text-foreground "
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
