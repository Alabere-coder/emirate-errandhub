import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  AlertCircle,
  Wrench,
  Wallet,
  Pencil,
  CheckCircle2,
} from "lucide-react";

import { requireRole } from "@/lib/auth/require-role";
import { createClient } from "@/lib/supabase/server";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import { QuoteActions } from "@/components/dashboard/customer/quotes/quote-actions";
import { JobStatusCard } from "@/components/dashboard/customer/requests/job-status-card";
import { AssignedWorkerCard } from "@/components/dashboard/customer/requests/assigned-worker-card";
import { JobStatusTimeline } from "@/components/dashboard/customer/requests/job-status-timeline";
import { CustomerRequestTabs } from "@/components/dashboard/customer/requests/customer-request-tabs";

import { ChatBox } from "@/components/dashboard/shared/chat-box";

import {
  RequestMediaGallery,
  type RequestMediaItem,
} from "@/components/dashboard/shared/request-media-gallery";

import { JobMediaGallery } from "@/components/dashboard/jobs/job-media-gallery";

import { DeleteServiceRequestButton } from "@/components/dashboard/customer/requests/delete-service-request-button";
import { ConfirmJobCompletionButton } from "@/components/dashboard/customer/requests/confirm-job-completion-button";
import { PayJobButton } from "@/components/dashboard/customer/payments/pay-job-button";
import { getJobPaymentSummary } from "@/lib/actions/payments";

type RequestDetailsPageProps = {
  params: Promise<{
    id: string;
  }>;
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

type JobStatusHistoryItem = {
  id: string;
  status: string;
  note: string | null;
  changed_by: string | null;
  created_at: string;
};

function formatDate(value: string | null) {
  if (!value) return "Not specified";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
  }).format(new Date(`${value}T00:00:00`));
}

function formatTime(value: string | null) {
  if (!value) return "Not specified";

  const [hours, minutes] = value.split(":").map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return value;
  }

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return new Intl.DateTimeFormat("en-NG", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatCurrency(value: number | null, currency: string) {
  if (value === null) {
    return "Not specified";
  }

  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString()}`;
  }
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    pending: "Pending",
    quoted: "Quoted",
    accepted: "Accepted",
    assigned: "Worker Assigned",
    in_progress: "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
    rejected: "Rejected",
  };

  return labels[status] ?? (status.replaceAll("_", " ") || "Unknown");
}

function getStatusClassName(status: string) {
  switch (status) {
    case "pending":
      return "border-yellow-200 bg-yellow-100 text-yellow-800 dark:border-yellow-500/30 dark:bg-yellow-500/15 dark:text-yellow-300";

    case "quoted":
      return "border-blue-200 bg-blue-100 text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300";

    case "accepted":
      return "border-indigo-200 bg-indigo-100 text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300";

    case "assigned":
      return "border-purple-200 bg-purple-100 text-purple-800 dark:border-purple-500/30 dark:bg-purple-500/15 dark:text-purple-300";

    case "in_progress":
      return "border-orange-200 bg-orange-100 text-orange-800 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300";

    case "completed":
      return "border-green-200 bg-green-100 text-green-800 dark:border-green-500/30 dark:bg-green-500/15 dark:text-green-300";

    case "cancelled":
    case "rejected":
      return "border-red-200 bg-red-100 text-red-800 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300";

    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

export default async function CustomerRequestDetailsPage({
  params,
}: RequestDetailsPageProps) {
  const { user } = await requireRole(["customer"]);
  const { id } = await params;
  const supabase = await createClient();

  const { data: request, error } = await supabase
    .from("service_requests")
    .select(
      `
        id,
        customer_id,
        category_id,
        service_id,
        title,
        description,
        budget,
        currency,
        preferred_date,
        preferred_time,
        is_urgent,
        address,
        city,
        state,
        latitude,
        longitude,
        status,
        created_at,
        updated_at,
        service_categories (
          id,
          name,
          description
        ),
        services (
          id,
          name,
          description
        )
      `,
    )
    .eq("id", id)
    .eq("customer_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Load customer request error:", error);

    return (
      <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">
        <Link
          href="/dashboard/customer/requests"
          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Requests
        </Link>

        <Card className="overflow-hidden rounded-2xl border-border shadow-sm">
          <CardContent className="px-6 py-14 text-center sm:px-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400">
              <AlertCircle className="h-7 w-7" />
            </div>

            <h1 className="mt-5 text-xl font-bold tracking-tight text-foreground">
              Unable to load request
            </h1>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Something went wrong while loading this request.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!request) {
    notFound();
  }

  // Request media
  const { data: requestMediaRows, error: mediaError } = await supabase
    .from("service_request_media")
    .select("id, file_url, file_type, created_at")
    .eq("request_id", request.id)
    .order("created_at", { ascending: true });

  if (mediaError) {
    console.error("Load request media error:", mediaError);
  }

  const requestMedia: RequestMediaItem[] = [];

  for (const media of requestMediaRows ?? []) {
    const { data: signedUrlData, error: signedUrlError } =
      await supabase.storage
        .from("request-media")
        .createSignedUrl(media.file_url, 60 * 60);

    if (signedUrlError || !signedUrlData?.signedUrl) {
      console.error("Create request media signed URL error:", {
        mediaId: media.id,
        path: media.file_url,
        error: signedUrlError,
      });

      continue;
    }

    requestMedia.push({
      ...media,
      signed_url: signedUrlData.signedUrl,
    });
  }

  const category = Array.isArray(request.service_categories)
    ? request.service_categories[0]
    : request.service_categories;

  const service = Array.isArray(request.services)
    ? request.services[0]
    : request.services;

  // Quotations
  const { data: quotes, error: quotesError } = await supabase
    .from("quotes")
    .select(
      `
        id,
        amount,
        currency,
        message,
        estimated_duration_minutes,
        status,
        created_at,
        worker_id
      `,
    )
    .eq("request_id", request.id)
    .order("created_at", { ascending: true });

  if (quotesError) {
    console.error("Load customer quotes error:", quotesError);
  }

  // Job
  const { data: job, error: jobError } = await supabase
    .from("jobs")
    .select(
      `
        id,
        quote_id,
        worker_id,
        agreed_amount,
        currency,
        status,
        payment_plan,
        deposit_percentage,
        upfront_amount,
        scheduled_at,
        started_at,
        completed_at,
        customer_confirmed_at,
        created_at,
        updated_at,
        worker_profiles (
          id,
          user_id,
          bio,
          years_of_experience,
          starting_price,
          currency,
          verification_status,
          is_available
        )
      `,
    )
    .eq("request_id", request.id)
    .maybeSingle();

  if (jobError) {
    console.error("Customer job lookup error:", jobError);
  }

  const paymentSummary =
    job && (job.status === "assigned" || job.status === "completed")
      ? await getJobPaymentSummary(job.id)
      : null;

  if (paymentSummary?.error) {
    console.error("Customer payment summary error:", paymentSummary.error);
  }

  // Job media
  let jobMedia: JobMedia[] = [];

  if (job?.id) {
    const { data: media, error: jobMediaError } = await supabase
      .from("job_media")
      .select(
        `
          id,
          file_url,
          file_type,
          media_type,
          uploaded_by,
          created_at
        `,
      )
      .eq("job_id", job.id)
      .order("created_at", { ascending: true });

    if (jobMediaError) {
      console.error("Load job media error:", jobMediaError);
    }

    for (const mediaItem of media ?? []) {
      const { data: signedUrlData, error: signedUrlError } =
        await supabase.storage
          .from("job-media")
          .createSignedUrl(mediaItem.file_url, 60 * 60);

      if (signedUrlError || !signedUrlData?.signedUrl) {
        console.error("Create job media signed URL error:", {
          mediaId: mediaItem.id,
          path: mediaItem.file_url,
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
  }

  // Assigned worker
  let assignedWorkerProfile = null;
  let assignedWorker = null;

  if (job?.worker_profiles) {
    const workerProfile = Array.isArray(job.worker_profiles)
      ? job.worker_profiles[0]
      : job.worker_profiles;

    assignedWorkerProfile = workerProfile;

    if (workerProfile?.user_id) {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select(
          `
            id,
            first_name,
            last_name,
            avatar_url
          `,
        )
        .eq("id", workerProfile.user_id)
        .maybeSingle();

      if (profileError) {
        console.error("Assigned worker profile error:", profileError);
      }

      assignedWorker = profile;
    }
  }

  // Conversation and messages
  let conversation = null;

  let conversationMessages: Array<{
    id: string;
    message: string | null;
    sender_id: string;
    created_at: string;
  }> = [];

  if (job?.id) {
    const { data: conversationData, error: conversationError } = await supabase
      .from("conversations")
      .select("id")
      .eq("job_id", job.id)
      .maybeSingle();

    if (conversationError) {
      console.error("Conversation lookup error:", conversationError);
    }

    conversation = conversationData;

    if (conversation?.id) {
      const { data: messages, error: messagesError } = await supabase
        .from("messages")
        .select(
          `
            id,
            message,
            sender_id,
            created_at
          `,
        )
        .eq("conversation_id", conversation.id)
        .order("created_at", {
          ascending: true,
        });

      if (messagesError) {
        console.error("Messages lookup error:", messagesError);
      } else {
        conversationMessages = messages ?? [];
      }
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

  // Job status history
  let jobStatusHistory: JobStatusHistoryItem[] = [];

  if (job?.id) {
    const { data: history, error: historyError } = await supabase
      .from("job_status_history")
      .select(
        `
          id,
          status,
          note,
          changed_by,
          created_at
        `,
      )
      .eq("job_id", job.id)
      .order("created_at", { ascending: true });

    if (historyError) {
      console.error("Load job status history error:", historyError);
    }

    jobStatusHistory = history ?? [];
  }

  return (
    <CustomerRequestTabs
      conversationId={conversation?.id ?? null}
      customerId={user.id}
      unreadMessageCount={unreadMessageCount}
      overview={
        <div className="space-y-6">
          {/* Request header */}
          <Card className="overflow-hidden rounded-2xl border-0 bg-emerald-950 text-white shadow-lg shadow-emerald-950/10">
            <CardContent className="relative p-6 sm:p-8">
              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="mb-4 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-50">
                      Request details
                    </span>

                    {request.is_urgent && (
                      <Badge
                        variant="destructive"
                        className="gap-1 rounded-full border border-red-300/20"
                      >
                        <AlertCircle className="h-3 w-3" />
                        Urgent
                      </Badge>
                    )}
                  </div>

                  <h1 className="wrap-break-word text-2xl font-bold tracking-tight sm:text-3xl">
                    {request.title}
                  </h1>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-emerald-100/90">
                    <span>{category?.name ?? "Service category"}</span>

                    {service?.name && (
                      <>
                        <span className="text-emerald-100/50">/</span>
                        <span>{service.name}</span>
                      </>
                    )}
                  </div>

                  <p className="mt-4 text-sm text-emerald-100/70">
                    Request reference:{" "}
                    <span className="font-mono text-emerald-50">
                      {request.id}
                    </span>
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
                  {request.status === "pending" && (
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/dashboard/customer/requests/${request.id}/edit`}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                      >
                        <Pencil className="h-4 w-4" />
                        Edit Request
                      </Link>

                      <DeleteServiceRequestButton requestId={request.id} />
                    </div>
                  )}

                  <Badge
                    className={`${getStatusClassName(request.status)} rounded-full border px-3 py-1.5`}
                  >
                    {getStatusLabel(request.status)}
                  </Badge>

                  <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm sm:min-w-48">
                    <p className="text-xs font-medium text-emerald-100/80">
                      Your budget
                    </p>

                    <p className="mt-1 text-xl font-bold text-white">
                      {formatCurrency(request.budget, request.currency)}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Job tracking */}
          {job && (
            <>
              <Card className="overflow-hidden rounded-2xl border-border shadow-sm">
                <CardHeader className="border-b border-border px-5 py-5 sm:px-6">
                  <CardTitle className="text-lg font-bold text-foreground">
                    Job Tracking
                  </CardTitle>
                </CardHeader>

                <CardContent className="p-5 sm:p-6">
                  <JobStatusCard
                    status={job.status}
                    agreedAmount={job.agreed_amount}
                    currency={job.currency}
                    scheduledAt={job.scheduled_at}
                    startedAt={job.started_at}
                    completedAt={job.completed_at}
                  />

                  {(job.status === "assigned" ||
                    job.status === "completed") && (
                    <div className="mt-5 border-t border-border pt-5">
                      <h3 className="font-semibold text-foreground">
                        Job Payment
                      </h3>

                      <p className="mb-4 mt-1 text-sm leading-6 text-muted-foreground">
                        {job.status === "completed"
                          ? "This job is complete, but payment has not been recorded. Complete payment to finalize the job's payment record."
                          : "Complete the required upfront payment before your service provider starts the job."}
                      </p>

                      {paymentSummary && !paymentSummary.error && (
                        <PayJobButton
                          jobId={job.id}
                          paymentSummary={paymentSummary}
                        />
                      )}
                    </div>
                  )}

                  {job.status === "completed" && (
                    <div className="mt-5 border-t border-border pt-5">
                      {job.customer_confirmed_at ? (
                        <div className="rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-500/25 dark:bg-green-500/10">
                          <div className="flex items-center gap-2 text-sm font-semibold text-green-800 dark:text-green-300">
                            <CheckCircle2 className="h-5 w-5" />
                            Completion confirmed
                          </div>

                          <p className="mt-1 text-sm leading-6 text-green-700 dark:text-green-200/80">
                            You have confirmed this job. Earnings release
                            remains subject to payment verification and
                            administrator approval.
                          </p>
                        </div>
                      ) : (
                        <ConfirmJobCompletionButton jobId={job.id} />
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              <JobStatusTimeline history={jobStatusHistory} />

              <div className="overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
                <AssignedWorkerCard
                  worker={assignedWorker}
                  workerProfile={assignedWorkerProfile}
                />
              </div>
            </>
          )}
        </div>
      }
      quotations={
        <div className="space-y-6">
          <Card className="overflow-hidden rounded-2xl border-border shadow-sm">
            <CardHeader className="border-b border-border bg-card px-5 py-5 sm:px-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-lg font-bold text-foreground">
                    Quotations
                  </CardTitle>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Review the offers submitted for your request.
                  </p>
                </div>

                {quotes && quotes.length > 0 && (
                  <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-emerald-100 px-2 text-sm font-bold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                    {quotes.length}
                  </span>
                )}
              </div>
            </CardHeader>

            <CardContent className="p-5 sm:p-6">
              {quotesError ? (
                <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4">
                  <p className="text-sm text-destructive">
                    Unable to load quotations for this request.
                  </p>
                </div>
              ) : !quotes || quotes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-muted/50 px-5 py-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-card text-muted-foreground shadow-sm ring-1 ring-border">
                    <Wallet className="h-5 w-5" />
                  </div>

                  <h3 className="mt-4 font-semibold text-foreground">
                    No quotations yet
                  </h3>

                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                    Service providers have not submitted any quotations for this
                    request yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {quotes.map((quote) => (
                    <div
                      key={quote.id}
                      className="overflow-hidden rounded-xl border border-border transition-colors hover:border-emerald-300 dark:hover:border-emerald-700"
                    >
                      <div className="p-4 sm:p-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground">
                              Service Provider
                            </p>

                            <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
                              {quote.worker_id}
                            </p>
                          </div>

                          <Badge
                            className={`w-fit rounded-full border px-3 py-1 ${
                              quote.status === "pending"
                                ? "border-yellow-200 bg-yellow-100 text-yellow-800 dark:border-yellow-500/30 dark:bg-yellow-500/15 dark:text-yellow-300"
                                : quote.status === "accepted"
                                  ? "border-green-200 bg-green-100 text-green-800 dark:border-green-500/30 dark:bg-green-500/15 dark:text-green-300"
                                  : quote.status === "rejected"
                                    ? "border-red-200 bg-red-100 text-red-800 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300"
                                    : "border-border bg-muted text-muted-foreground"
                            }`}
                          >
                            {getStatusLabel(quote.status)}
                          </Badge>
                        </div>

                        <div className="mt-5 grid gap-4 rounded-xl bg-muted/70 p-4 sm:grid-cols-2">
                          <div>
                            <p className="text-xs font-medium text-muted-foreground">
                              Quotation amount
                            </p>

                            <p className="mt-1 text-xl font-bold tracking-tight text-foreground">
                              {formatCurrency(quote.amount, quote.currency)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-medium text-muted-foreground">
                              Estimated duration
                            </p>

                            <p className="mt-1 text-sm font-semibold text-foreground">
                              {quote.estimated_duration_minutes === null
                                ? "Not specified"
                                : quote.estimated_duration_minutes >= 60
                                  ? `${Math.floor(
                                      quote.estimated_duration_minutes / 60,
                                    )} hour${
                                      Math.floor(
                                        quote.estimated_duration_minutes / 60,
                                      ) === 1
                                        ? ""
                                        : "s"
                                    }${
                                      quote.estimated_duration_minutes % 60
                                        ? ` ${
                                            quote.estimated_duration_minutes %
                                            60
                                          } minutes`
                                        : ""
                                    }`
                                  : `${quote.estimated_duration_minutes} minute${
                                      quote.estimated_duration_minutes === 1
                                        ? ""
                                        : "s"
                                    }`}
                            </p>
                          </div>
                        </div>

                        {quote.message && (
                          <div className="mt-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                              Provider message
                            </p>

                            <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm leading-6 text-muted-foreground">
                              {quote.message}
                            </p>
                          </div>
                        )}

                        <div className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
                          Submitted{" "}
                          {new Intl.DateTimeFormat("en-NG", {
                            dateStyle: "medium",
                          }).format(new Date(quote.created_at))}
                        </div>
                      </div>

                      {quote.status === "pending" && (
                        <div className="border-t border-border bg-muted/50 p-4 sm:px-5">
                          <QuoteActions quoteId={quote.id} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      }
      media={
        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <RequestMediaGallery media={requestMedia} />
          </div>

          {job && (
            <div className="overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
              <JobMediaGallery media={jobMedia} />
            </div>
          )}
        </div>
      }
      messages={
        conversation ? (
          <ChatBox
            conversationId={conversation.id}
            currentUserId={user.id}
            initialMessages={conversationMessages}
          />
        ) : null
      }
      details={
        <div className="space-y-6">
          {/* Request description */}
          <Card className="overflow-hidden rounded-2xl border-border shadow-sm">
            <CardHeader className="border-b border-border px-5 py-5 sm:px-6">
              <CardTitle className="text-lg font-bold text-foreground">
                Request Details
              </CardTitle>
            </CardHeader>

            <CardContent className="p-5 sm:p-6">
              <p className="whitespace-pre-wrap wrap-break-word text-sm leading-7 text-muted-foreground">
                {request.description}
              </p>
            </CardContent>
          </Card>

          {/* Service information */}
          <Card className="overflow-hidden rounded-2xl border-border shadow-sm">
            <CardHeader className="border-b border-border px-5 py-5 sm:px-6">
              <CardTitle className="text-lg font-bold text-foreground">
                Service Information
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-5 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <Wrench className="h-5 w-5" />
                </div>

                <div className="min-w-0 pt-0.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    Category
                  </p>

                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {category?.name ?? "Not specified"}
                  </p>
                </div>
              </div>

              {service && (
                <div className="flex items-start gap-3 border-t border-border pt-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <Wrench className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 pt-0.5">
                    <p className="text-xs font-medium text-muted-foreground">
                      Specific service
                    </p>

                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {service.name}
                    </p>

                    {service.description && (
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {service.description}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Service location */}
          <Card className="overflow-hidden rounded-2xl border-border shadow-sm">
            <CardHeader className="border-b border-border px-5 py-5 sm:px-6">
              <CardTitle className="text-lg font-bold text-foreground">
                Service Location
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-5 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <MapPin className="h-5 w-5" />
                </div>

                <div className="min-w-0 pt-0.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    Address
                  </p>

                  <p className="mt-1 wrap-break-word text-sm font-semibold leading-6 text-foreground">
                    {request.address ?? "Not specified"}
                  </p>
                </div>
              </div>

              {(request.city || request.state) && (
                <div className="flex items-start gap-3 border-t border-border pt-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <MapPin className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 pt-0.5">
                    <p className="text-xs font-medium text-muted-foreground">
                      City / State
                    </p>

                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {[request.city, request.state].filter(Boolean).join(", ")}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Preferred schedule */}
          <Card className="overflow-hidden rounded-2xl border-border shadow-sm">
            <CardHeader className="border-b border-border px-5 py-5">
              <CardTitle className="text-base font-bold text-foreground">
                Schedule
              </CardTitle>

              <p className="text-sm text-muted-foreground">
                Your preferred service timing.
              </p>
            </CardHeader>

            <CardContent className="space-y-5 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <CalendarDays className="h-4 w-4" />
                </div>

                <div className="min-w-0 pt-0.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    Preferred date
                  </p>

                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {formatDate(request.preferred_date)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Clock3 className="h-4 w-4" />
                </div>

                <div className="min-w-0 pt-0.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    Preferred time
                  </p>

                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {formatTime(request.preferred_time)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Request information */}
          <Card className="overflow-hidden rounded-2xl border-border shadow-sm">
            <CardHeader className="border-b border-border px-5 py-5">
              <CardTitle className="text-base font-bold text-foreground">
                Request Information
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4 p-5 text-sm">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Request ID
                </p>

                <p className="mt-1 break-all font-mono text-xs leading-5 text-foreground">
                  {request.id}
                </p>
              </div>

              <div className="border-t border-border pt-4">
                <p className="text-xs font-medium text-muted-foreground">
                  Created
                </p>

                <p className="mt-1 font-medium text-foreground">
                  {new Intl.DateTimeFormat("en-NG", {
                    dateStyle: "medium",
                  }).format(new Date(request.created_at))}
                </p>
              </div>

              <div className="border-t border-border pt-4">
                <p className="text-xs font-medium text-muted-foreground">
                  Last updated
                </p>

                <p className="mt-1 font-medium text-foreground">
                  {new Intl.DateTimeFormat("en-NG", {
                    dateStyle: "medium",
                  }).format(new Date(request.updated_at))}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Helpful information */}
          <div className="rounded-2xl border border-emerald-200 bg-linear-to-br from-emerald-50 to-background p-5 dark:border-emerald-900/60 dark:from-emerald-950/40 dark:to-card">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-card text-emerald-700 shadow-sm ring-1 ring-emerald-200 dark:text-emerald-300 dark:ring-emerald-800">
              <Wrench className="h-5 w-5" />
            </div>

            <h3 className="mt-4 text-sm font-bold text-foreground">
              Your service, at a glance
            </h3>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Review quotations, check your preferred schedule, and follow your
              job&apos;s progress from this page.
            </p>

            <Link
              href="/dashboard/customer/requests"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800 dark:text-emerald-300 dark:hover:text-emerald-200"
            >
              <ArrowLeft className="h-4 w-4" />
              All my requests
            </Link>
          </div>
        </div>
      }
    />
  );
}
