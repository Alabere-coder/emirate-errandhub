"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";

import {
  Camera,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  Upload,
} from "lucide-react";

import { uploadWorkerAvatar } from "@/lib/actions/worker-avatar";
import type { WorkerProfileActionState } from "@/lib/actions/worker-profile";

import { Button } from "@/components/ui/button";

const initialState: WorkerProfileActionState = {};

function UploadButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      size="sm"
      disabled={pending}
      className="mt-3 gap-2 rounded-lg"
    >
      {pending ? (
        <>
          <LoaderCircle className="size-4 animate-spin" />
          Uploading...
        </>
      ) : (
        <>
          <Upload className="size-4" />
          Upload picture
        </>
      )}
    </Button>
  );
}

export function WorkerAvatarUploadForm({
  avatarUrl,
  initials,
}: {
  avatarUrl: string | null;
  initials: string;
}) {
  const [state, formAction] = useActionState(uploadWorkerAvatar, initialState);

  return (
    <section className="space-y-5">
      <form
        action={formAction}
        className="flex flex-col gap-4 sm:flex-row sm:items-center"
      >
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted text-xl font-semibold text-foreground">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt="Your profile picture"
              width={80}
              height={80}
              className="size-full object-cover"
            />
          ) : (
            initials
          )}
        </div>

        <div className="min-w-0 flex-1">
          <input
            type="file"
            name="avatar"
            accept="image/jpeg,image/png,image/webp"
            required
            className="mt-3 block w-full cursor-pointer text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-border file:bg-background file:px-3 file:py-2 file:text-sm file:font-medium file:text-foreground hover:file:bg-muted"
          />

          <UploadButton />
        </div>
      </form>

      {state.error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <p>{state.error}</p>
        </div>
      )}

      {state.success && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <p>{state.success}</p>
        </div>
      )}
    </section>
  );
}
