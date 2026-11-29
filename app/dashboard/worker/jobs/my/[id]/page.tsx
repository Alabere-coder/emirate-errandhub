import Link from "next/link";
import { notFound } from "next/navigation";

import { requireRole } from "@/lib/auth/require-role";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Wallet,
  BriefcaseBusiness,
  AlertTriangle,
} from "lucide-react";

import { JobStatusActions } from "@/components/dashboard/worker/jobs/job-status-actions";
import { WorkerJobTabs } from "@/components/dashboard/worker/jobs/worker-job-tabs";
import { ChatBox } from "@/components/dashboard/shared/chat-box";
import { JobMediaUploader } from "@/components/dashboard/shared/job-media-uploader";

import {
  RequestMediaGallery,
  type RequestMediaItem,
} from "@/components/dashboard/shared/request-media-gallery";

type WorkerJobPageProps = {
  params: Promise<{ id: string }>;
};

type JobMedia = {
  id: string;
  file_url: string;
  file_type: string;
  media_type: "before" | "during" | "after" | "proof" | "other";
  uploaded_by: string;
  created_at: string;
  signed_url: string;
};

const statusLabels: Record<string, string> = {
  assigned: "Assigned",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

const mediaTypeLabels: Record<string, string> = {
  before: "Before",
  during: "During",
  after: "After",
  proof: "Proof of completion",
  other: "Other",
};

function formatStatus(status: string) {
  return (
    statusLabels[status] ??
    status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase())
  );
}

function formatDate(value: string | null | undefined) {
  if (!value) return "Not recorded";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatCurrency(amount: number | null, currency: string | null) {
  if (amount === null) return "Amount unavailable";

  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: currency || "NGN",
      maximumFractionDigits: 0,
    }).format(Number(amount));
  } catch {
    return `${currency || "NGN"} ${Number(amount).toLocaleString("en-NG")}`;
  }
}

function getStatusClasses(status: string) {
  switch (status) {
    case "assigned":
      return "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-300 dark:ring-blue-400/20";
    case "in_progress":
      return "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-400/20";
    case "completed":
      return "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-400/20";
    case "cancelled":
      return "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-400/20";
    default:
      return "bg-muted text-foreground ring-border";
  }
}

export default async function WorkerJobDetailPage({
  params,
}: WorkerJobPageProps) {
  const { id } = await params;

  const { user, supabase } = await requireRole(["worker"]);

  const { data: workerProfile, error: workerProfileError } = await supabase
    .from("worker_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (workerProfileError) {
    console.error("Worker profile lookup error:", workerProfileError);

    return (
      <div className="mx-auto max-w-7xl py-8 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-destructive">
              Unable to load your worker profile. Please try again.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!workerProfile) notFound();

  const { data: job, error } = await supabase
    .from("jobs")
    .select(
      `
      id,
      request_id,
      quote_id,
      customer_id,
      worker_id,
      agreed_amount,
      currency,
      status,
      scheduled_at,
      started_at,
      completed_at,
      created_at,
      updated_at,
      service_requests (
        id,
        title,
        description,
        address,
        city,
        state,
        preferred_date,
        preferred_time,
        is_urgent
      )
    `,
    )
    .eq("id", id)
    .eq("worker_id", workerProfile.id)
    .maybeSingle();

  if (error) {
    console.error("Worker job lookup error:", error);

    return (
      <div className="mx-auto max-w-7xl py-8 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-destructive">
              Unable to load this job. Please try again.
            </p>

            <Link
              href="/dashboard/worker/jobs/my"
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to My Jobs
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!job) notFound();

  const request = Array.isArray(job.service_requests)
    ? job.service_requests[0]
    : job.service_requests;

  let requestMedia: RequestMediaItem[] = [];

  if (request?.id) {
    const { data: media, error: requestMediaError } = await supabase
      .from("service_request_media")
      .select("id, file_url, file_type, created_at")
      .eq("request_id", request.id)
      .order("created_at", { ascending: true });

    if (requestMediaError) {
      console.error("Load worker request media error:", requestMediaError);
    }

    for (const mediaItem of media ?? []) {
      const { data: signedUrlData, error: signedUrlError } =
        await supabase.storage
          .from("request-media")
          .createSignedUrl(mediaItem.file_url, 60 * 60);

      if (signedUrlError || !signedUrlData?.signedUrl) {
        console.error("Create worker request media signed URL error:", {
          mediaId: mediaItem.id,
          error: signedUrlError,
        });

        continue;
      }

      requestMedia.push({
        ...mediaItem,
        signed_url: signedUrlData.signedUrl,
      });
    }
  }

  let jobMedia: JobMedia[] = [];

  const { data: media, error: jobMediaError } = await supabase
    .from("job_media")
    .select("id, file_url, file_type, media_type, uploaded_by, created_at")
    .eq("job_id", job.id)
    .order("created_at", { ascending: true });

  if (jobMediaError) {
    console.error("Load worker job media error:", jobMediaError);
  }

  for (const mediaItem of media ?? []) {
    const { data: signedUrlData, error: signedUrlError } =
      await supabase.storage
        .from("job-media")
        .createSignedUrl(mediaItem.file_url, 60 * 60);

    if (signedUrlError || !signedUrlData?.signedUrl) {
      console.error("Create worker job media signed URL error:", {
        mediaId: mediaItem.id,
        error: signedUrlError,
      });

      continue;
    }

    jobMedia.push({
      ...mediaItem,
      media_type: mediaItem.media_type as JobMedia["media_type"],
      signed_url: signedUrlData.signedUrl,
    });
  }

  const status = formatStatus(job.status);

  const { data: conversation, error: conversationError } = await supabase
    .from("conversations")
    .select("id")
    .eq("job_id", job.id)
    .maybeSingle();

  if (conversationError) {
    console.error("Conversation lookup error:", conversationError);
  }

  let conversationMessages: Array<{
    id: string;
    message: string | null;
    sender_id: string;
    created_at: string;
  }> = [];

  if (conversation?.id) {
    const { data: messages, error: messagesError } = await supabase
      .from("messages")
      .select("id, message, sender_id, created_at")
      .eq("conversation_id", conversation.id)
      .order("created_at", { ascending: true });

    if (messagesError) {
      console.error("Messages lookup error:", messagesError);
    } else {
      conversationMessages = messages ?? [];
    }
  }

  let unreadMessageCount = 0;

  if (conversation?.id) {
    const { data: participant, error: participantError } = await supabase
      .from("conversation_participants")
      .select("last_read_at")
      .eq("conversation_id", conversation.id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (participantError) {
      console.error("Load conversation read status error:", participantError);
    } else {
      let unreadQuery = supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .eq("conversation_id", conversation.id)
        .neq("sender_id", user.id);

      if (participant?.last_read_at) {
        unreadQuery = unreadQuery.gt("created_at", participant.last_read_at);
      }

      const { count, error: unreadError } = await unreadQuery;

      if (unreadError) {
        console.error("Load unread message count error:", unreadError);
      } else {
        unreadMessageCount = count ?? 0;
      }
    }
  }

  const location = [request?.address, request?.city, request?.state]
    .filter(Boolean)
    .join(", ");

  const timeline = [
    {
      label: "Job assigned",
      date: job.created_at,
      completed: true,
      icon: BriefcaseBusiness,
    },
    {
      label: "Work started",
      date: job.started_at,
      completed: Boolean(job.started_at),
      icon: Clock3,
    },
    {
      label: "Job completed",
      date: job.completed_at,
      completed: Boolean(job.completed_at),
      icon: CheckCircle2,
    },
  ];

  const overviewContent = (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link
            href="/dashboard/worker/jobs/my"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Jobs
          </Link>

          <p className="text-sm font-semibold text-primary">WORKER WORKSPACE</p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {request?.title ?? "Service Job"}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Review the request, manage your work, and communicate with the
            customer.
          </p>
        </div>

        <span
          className={`inline-flex w-fit shrink-0 rounded-full px-4 py-2 text-sm font-medium ring-1 ring-inset ${getStatusClasses(job.status)}`}
        >
          {status}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="sm:col-span-2 lg:col-span-1">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              <Wallet className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <p className="text-xl font-bold tracking-tight">
                {formatCurrency(job.agreed_amount, job.currency)}
              </p>
              <p className="text-xs text-muted-foreground">Agreed job amount</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Assigned</p>
            <p className="mt-1 text-sm font-semibold">
              {formatDate(job.created_at)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Preferred schedule</p>
            <p className="mt-1 text-sm font-semibold">
              {request?.preferred_date || "Not specified"}
            </p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Service Request</CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {request?.is_urgent && (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>This is an urgent service request.</span>
            </div>
          )}

          <div>
            <h2 className="text-sm font-semibold">Description</h2>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
              {request?.description || "No description provided."}
            </p>
          </div>

          <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
            <div>
              <p className="text-sm font-semibold">Service location</p>

              <div className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{location || "Address not provided"}</span>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold">Preferred schedule</p>

              <div className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" />

                <span>
                  {request?.preferred_date || "Date not specified"}
                  {request?.preferred_time
                    ? ` · ${request.preferred_time}`
                    : ""}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* <RequestMediaGallery media={requestMedia} /> */}

      <Card>
        <CardHeader>
          <CardTitle>Job Timeline</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="space-y-5">
            {timeline.map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.label} className="flex gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      item.completed
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 flex-1 pt-1">
                    <p className="text-sm font-medium">{item.label}</p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.date ? formatDate(item.date) : "Awaiting this step"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const mediaContent = (
    <div className="space-y-6">
      <RequestMediaGallery media={requestMedia} />
      <Card>
        <CardHeader>
          <CardTitle>Job Media</CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          <JobMediaUploader jobId={job.id} />

          {jobMedia.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Wallet className="h-5 w-5" />
              </div>

              <p className="mt-3 text-sm font-medium">
                No job media uploaded yet
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                Photos and videos uploaded for this job will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {jobMedia.map((item) => {
                const isVideo = item.file_type.startsWith("video/");

                return (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-xl border border-border bg-muted/20"
                  >
                    {isVideo ? (
                      <video
                        src={item.signed_url}
                        controls
                        preload="metadata"
                        className="aspect-video w-full object-cover"
                      />
                    ) : (
                      <a
                        href={item.signed_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block"
                      >
                        <img
                          src={item.signed_url}
                          alt={mediaTypeLabels[item.media_type] ?? "Job media"}
                          className="aspect-video w-full object-cover transition-opacity hover:opacity-90"
                        />
                      </a>
                    )}

                    <div className="border-t border-border px-3 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                          {mediaTypeLabels[item.media_type] ?? "Other"}
                        </span>

                        <span className="text-xs text-muted-foreground">
                          {formatDate(item.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const messagesContent = (
    <div className="space-y-6">
      {conversation?.id ? (
        <ChatBox
          conversationId={conversation.id}
          currentUserId={user.id}
          initialMessages={conversationMessages}
        />
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="font-medium">Conversation unavailable</p>
            <p className="mt-2 text-sm text-muted-foreground">
              There is no customer conversation associated with this job yet.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const detailsContent = (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Job Information</CardTitle>
        </CardHeader>

        <CardContent>
          <dl className="grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted-foreground">Job ID</dt>
              <dd className="mt-1 break-all text-sm font-medium">{job.id}</dd>
            </div>

            <div>
              <dt className="text-sm text-muted-foreground">Request ID</dt>
              <dd className="mt-1 break-all text-sm font-medium">
                {job.request_id}
              </dd>
            </div>

            <div>
              <dt className="text-sm text-muted-foreground">Assigned</dt>
              <dd className="mt-1 text-sm font-medium">
                {formatDate(job.created_at)}
              </dd>
            </div>

            <div>
              <dt className="text-sm text-muted-foreground">Last updated</dt>
              <dd className="mt-1 text-sm font-medium">
                {formatDate(job.updated_at)}
              </dd>
            </div>

            <div>
              <dt className="text-sm text-muted-foreground">Scheduled</dt>
              <dd className="mt-1 text-sm font-medium">
                {formatDate(job.scheduled_at)}
              </dd>
            </div>

            <div>
              <dt className="text-sm text-muted-foreground">Job status</dt>
              <dd className="mt-1 text-sm font-medium">{status}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Agreed Payment</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              <Wallet className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <p className="text-2xl font-bold tracking-tight">
                {formatCurrency(job.agreed_amount, job.currency)}
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                Agreed job amount
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Job Timeline</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="space-y-5">
            {timeline.map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.label} className="flex gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      item.completed
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 flex-1 pt-1">
                    <p className="text-sm font-medium">{item.label}</p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.date ? formatDate(item.date) : "Awaiting this step"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Job Actions</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <JobStatusActions jobId={job.id} status={job.status} />

          <Link
            href={`/dashboard/disputes/new?jobId=${job.id}`}
            className="flex h-10 w-full items-center justify-center rounded-lg border border-border px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            <AlertTriangle className="mr-2 h-4 w-4" />
            Open a dispute
          </Link>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-4 sm:px-6 sm:py-8 lg:px-8">
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          <WorkerJobTabs
            conversationId={conversation?.id ?? null}
            workerId={user.id}
            unreadMessageCount={unreadMessageCount}
            overview={overviewContent}
            media={mediaContent}
            messages={messagesContent}
            details={detailsContent}
          />
        </div>
      </div>
    </div>
  );
}
