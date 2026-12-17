"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";

import {
  AlertTriangle,
  Bell,
  BriefcaseBusiness,
  Check,
  CheckCheck,
  CircleDollarSign,
  ClipboardList,
  FileText,
  LifeBuoy,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Trash2,
  Users,
  X,
  Megaphone,
  Settings,
} from "lucide-react";
import { useNotificationCount } from "@/components/notifications/notification-count-provider";

export type NotificationRole = "customer" | "worker" | "admin" | "super_admin";

export type Notification = {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
};

type NotificationsListProps = {
  initialNotifications: Notification[];
  role: NotificationRole;
};

const categoryDefinitions = {
  payments: {
    label: "Payments",
    icon: CircleDollarSign,
    color: "text-emerald-600 dark:text-emerald-400",
    background: "bg-emerald-500/10",
  },
  jobs: {
    label: "Jobs",
    icon: BriefcaseBusiness,
    color: "text-blue-600 dark:text-blue-400",
    background: "bg-blue-500/10",
  },
  requests: {
    label: "Requests & Quotes",
    icon: ClipboardList,
    color: "text-violet-600 dark:text-violet-400",
    background: "bg-violet-500/10",
  },
  disputes: {
    label: "Disputes",
    icon: ShieldCheck,
    color: "text-amber-600 dark:text-amber-400",
    background: "bg-amber-500/10",
  },
  messages: {
    label: "Messages",
    icon: MessageCircle,
    color: "text-sky-600 dark:text-sky-400",
    background: "bg-sky-500/10",
  },
  support: {
    label: "Support",
    icon: LifeBuoy,
    color: "text-orange-600 dark:text-orange-400",
    background: "bg-orange-500/10",
  },
  verification: {
    label: "Verification",
    icon: ShieldCheck,
    color: "text-indigo-600 dark:text-indigo-400",
    background: "bg-indigo-500/10",
  },
  users: {
    label: "Users",
    icon: Users,
    color: "text-cyan-600 dark:text-cyan-400",
    background: "bg-cyan-500/10",
  },
  marketing: {
    label: "Marketing",
    icon: Megaphone,
    color: "text-pink-600 dark:text-pink-400",
    background: "bg-pink-500/10",
  },
  admin: {
    label: "Platform",
    icon: Settings,
    color: "text-purple-600 dark:text-purple-400",
    background: "bg-purple-500/10",
  },
  others: {
    label: "Others",
    icon: Bell,
    color: "text-muted-foreground",
    background: "bg-muted",
  },
} as const;

type CategoryKey = keyof typeof categoryDefinitions;
type CategoryFilter = "all" | CategoryKey;
type ReadFilter = "all" | "unread" | "read";

const roleCategories: Record<NotificationRole, CategoryKey[]> = {
  customer: [
    "payments",
    "jobs",
    "requests",
    "disputes",
    "messages",
    "support",
    "others",
  ],
  worker: ["jobs", "payments", "messages", "verification", "support", "others"],
  admin: [
    "jobs",
    "requests",
    "payments",
    "disputes",
    "users",
    "messages",
    "support",
    "marketing",
    "others",
  ],
  super_admin: [
    "jobs",
    "requests",
    "payments",
    "disputes",
    "users",
    "messages",
    "support",
    "verification",
    "marketing",
    "admin",
    "others",
  ],
};

function getNotificationCategory(type: string): CategoryKey {
  if (type.startsWith("payment_") || type.startsWith("earnings_")) {
    return "payments";
  }

  if (type.startsWith("job_")) {
    return "jobs";
  }

  if (
    type.startsWith("request_") ||
    type.startsWith("service_request_") ||
    type.startsWith("quotation_")
  ) {
    return "requests";
  }

  if (type.startsWith("dispute_")) {
    return "disputes";
  }

  if (type === "new_message" || type.startsWith("message_")) {
    return "messages";
  }

  if (type.startsWith("support_")) {
    return "support";
  }

  if (
    type.startsWith("verification_") ||
    type.startsWith("worker_verification_") ||
    type.startsWith("document_")
  ) {
    return "verification";
  }

  if (type.startsWith("user_")) {
    return "users";
  }

  if (
    type.startsWith("marketing_") ||
    type.startsWith("campaign_") ||
    type.startsWith("promotion_")
  ) {
    return "marketing";
  }

  if (type.startsWith("admin_") || type.startsWith("platform_")) {
    return "admin";
  }

  return "others";
}

function formatNotificationDate(date: string) {
  return new Intl.DateTimeFormat("en-NG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Africa/Lagos",
  }).format(new Date(date));
}

function getDateGroup(date: string): string {
  const notificationDate = new Date(date);

  const today = new Date(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Lagos",
    }).format(new Date()),
  );

  const target = new Date(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Lagos",
    }).format(notificationDate),
  );

  const difference = Math.round(
    (today.getTime() - target.getTime()) / 86400000,
  );

  if (difference === 0) return "Today";
  if (difference === 1) return "Yesterday";
  if (difference <= 7 && difference > 0) return "This week";

  return "Earlier";
}

export function NotificationsList({
  initialNotifications,
  role,
}: NotificationsListProps) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [readFilter, setReadFilter] = useState<ReadFilter>("all");
  const [isPending, startTransition] = useTransition();
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const { refreshUnreadCount } = useNotificationCount();

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.is_read).length,
    [notifications],
  );

  const categories = roleCategories[role];

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryKey, { total: number; unread: number }> =
      Object.fromEntries(
        Object.keys(categoryDefinitions).map((key) => [
          key,
          { total: 0, unread: 0 },
        ]),
      ) as Record<CategoryKey, { total: number; unread: number }>;

    notifications.forEach((notification) => {
      const key = getNotificationCategory(notification.type);

      counts[key].total += 1;

      if (!notification.is_read) {
        counts[key].unread += 1;
      }
    });

    return counts;
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      const notificationCategory = getNotificationCategory(notification.type);

      const matchesCategory =
        category === "all" || notificationCategory === category;

      const matchesReadStatus =
        readFilter === "all" ||
        (readFilter === "unread" && !notification.is_read) ||
        (readFilter === "read" && notification.is_read);

      return matchesCategory && matchesReadStatus;
    });
  }, [notifications, category, readFilter]);

  const groupedNotifications = useMemo(() => {
    const groups: Record<string, Notification[]> = {};

    filteredNotifications.forEach((notification) => {
      const group = getDateGroup(notification.created_at);

      if (!groups[group]) groups[group] = [];

      groups[group].push(notification);
    });

    return ["Today", "Yesterday", "This week", "Earlier"]
      .filter((group) => groups[group]?.length)
      .map((group) => ({
        label: group,
        notifications: groups[group],
      }));
  }, [filteredNotifications]);

  function showFeedback(type: "success" | "error", message: string) {
    setFeedback({ type, message });
  }

  async function markAsRead(id: string) {
    startTransition(async () => {
      setFeedback(null);

      try {
        const response = await fetch("/api/notifications", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notificationId: id }),
        });

        if (!response.ok) {
          showFeedback("error", "Unable to mark notification as read.");
          return;
        }

        setNotifications((current) =>
          current.map((item) =>
            item.id === id ? { ...item, is_read: true } : item,
          ),
        );

        await refreshUnreadCount();
      } catch {
        showFeedback("error", "Something went wrong. Please try again.");
      }
    });
  }

  async function markAllAsRead() {
    startTransition(async () => {
      setFeedback(null);

      try {
        const response = await fetch("/api/notifications", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ markAll: true }),
        });

        if (!response.ok) {
          showFeedback("error", "Unable to mark all notifications as read.");
          return;
        }

        setNotifications((current) =>
          current.map((item) => ({ ...item, is_read: true })),
        );

        await refreshUnreadCount();

        showFeedback("success", "All notifications marked as read.");
      } catch {
        showFeedback("error", "Something went wrong. Please try again.");
      }
    });
  }

  async function deleteNotification(id: string) {
    startTransition(async () => {
      setFeedback(null);

      try {
        const response = await fetch("/api/notifications", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notificationId: id }),
        });

        if (!response.ok) {
          showFeedback("error", "Unable to delete notification.");
          return;
        }

        setNotifications((current) => current.filter((item) => item.id !== id));

        await refreshUnreadCount();

        showFeedback("success", "Notification deleted.");
      } catch {
        showFeedback("error", "Something went wrong. Please try again.");
      }
    });
  }

  async function clearAllNotifications() {
    startTransition(async () => {
      setFeedback(null);

      try {
        const response = await fetch("/api/notifications", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deleteAll: true }),
        });

        if (!response.ok) {
          showFeedback("error", "Unable to clear notifications.");
          return;
        }

        setNotifications([]);
        setShowClearConfirm(false);
        setCategory("all");
        setReadFilter("all");

        await refreshUnreadCount();

        showFeedback("success", "All notifications have been cleared.");
      } catch {
        showFeedback("error", "Something went wrong. Please try again.");
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Actions */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between w-full">
          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || isPending}
            className="inline-flex items-center gap-2 rounded-xl border border-border px-2.5 py-1.5 text-xs font-medium text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <CheckCheck className="size-4" />
            )}
            Mark all as read
          </button>

          {notifications.length > 0 && (
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-500/10 disabled:opacity-50 dark:text-red-400"
            >
              <Trash2 className="size-4" />
              Clear all
            </button>
          )}
        </div>
      </section>

      {/* Feedback */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-xs ${
            feedback.type === "success"
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-red-500/20 bg-red-500/10 text-red-700 dark:text-red-300"
          }`}
        >
          <span className="flex-1">{feedback.message}</span>

          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="rounded-md p-1 transition hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Read filters */}
      <section className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-foreground">Your updates</h2>
            <p className="text-xs text-muted-foreground">
              Filter notifications by their read status or category.
            </p>
          </div>

          <p className="text-xs text-muted-foreground">
            Showing {filteredNotifications.length} of {notifications.length}
          </p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {(
            [
              { key: "all", label: "All", count: notifications.length },
              { key: "unread", label: "Unread", count: unreadCount },
              {
                key: "read",
                label: "Read",
                count: notifications.length - unreadCount,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setReadFilter(item.key)}
              aria-pressed={readFilter === item.key}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                readFilter === item.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {item.label}
              <span
                className={`rounded-md px-1.5 py-0.5 text-xs ${
                  readFilter === item.key
                    ? "bg-white/15 text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {item.count}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="space-y-3">
        <h3 className="text-xs font-semibold text-foreground">
          Filter by category
        </h3>

        <div className="flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setCategory("all")}
            aria-pressed={category === "all"}
            className={`shrink-0 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
              category === "all"
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            All categories
          </button>

          {categories.map((key) => {
            const item = categoryDefinitions[key];
            const Icon = item.icon;
            const count = categoryCounts[key];
            const selected = category === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                aria-pressed={selected}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                  selected
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:bg-muted"
                }`}
              >
                <Icon className="size-4" />
                {item.label}

                {count.unread > 0 && (
                  <span className="rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {count.unread}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Notifications */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-muted">
              <Bell className="size-7 text-muted-foreground/60" />
            </div>

            <h3 className="mt-4 font-semibold text-foreground">
              {readFilter === "unread"
                ? "You're all caught up"
                : readFilter === "read"
                  ? "No read notifications"
                  : category === "all"
                    ? "No notifications yet"
                    : `No ${categoryDefinitions[category].label.toLowerCase()} notifications`}
            </h3>

            <p className="mt-1 max-w-sm text-xs leading-6 text-muted-foreground">
              {readFilter === "unread"
                ? "You don't have any unread notifications at the moment."
                : "New updates about your account and activities will appear here."}
            </p>

            {(category !== "all" || readFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setCategory("all");
                  setReadFilter("all");
                }}
                className="mt-4 text-xs font-semibold text-primary hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div>
            {groupedNotifications.map((group) => (
              <div key={group.label}>
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-muted/80 px-4 py-3 backdrop-blur-sm sm:px-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {group.label}
                  </h3>

                  <span className="text-xs text-muted-foreground">
                    {group.notifications.length} notification
                    {group.notifications.length === 1 ? "" : "s"}
                  </span>
                </div>

                <div className="divide-y divide-border">
                  {group.notifications.map((notification) => {
                    const categoryKey = getNotificationCategory(
                      notification.type,
                    );

                    const categoryInfo = categoryDefinitions[categoryKey];
                    const Icon = categoryInfo.icon;

                    return (
                      <article
                        key={notification.id}
                        className={`group flex gap-3 p-4 transition-colors hover:bg-muted/50 sm:gap-4 sm:px-5 ${
                          !notification.is_read ? "bg-emerald-500/[0.035]" : ""
                        }`}
                      >
                        <div
                          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${categoryInfo.background} ${categoryInfo.color}`}
                        >
                          <Icon className="size-4.5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                            <div className="flex min-w-0 items-center gap-2">
                              <h4
                                className={`min-w-0 text-xs font-semibold ${
                                  notification.is_read
                                    ? "text-foreground"
                                    : "text-foreground"
                                }`}
                              >
                                {notification.title}
                              </h4>

                              {!notification.is_read && (
                                <span className="size-2 shrink-0 rounded-full bg-red-500" />
                              )}
                            </div>

                            <time
                              dateTime={notification.created_at}
                              className="shrink-0 text-xs text-muted-foreground"
                            >
                              {formatNotificationDate(notification.created_at)}
                            </time>
                          </div>

                          <p className="mt-1 text-xs leading-6 text-muted-foreground">
                            {notification.message}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-3">
                              {notification.link && (
                                <Link
                                  href={notification.link}
                                  onClick={() => {
                                    if (!notification.is_read) {
                                      void markAsRead(notification.id);
                                    }
                                  }}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition hover:underline"
                                >
                                  View details
                                  <span aria-hidden="true">→</span>
                                </Link>
                              )}

                              {!notification.is_read && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void markAsRead(notification.id)
                                  }
                                  disabled={isPending}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition hover:text-foreground disabled:opacity-50"
                                >
                                  <Check className="size-3.5" />
                                  Mark as read
                                </button>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                void deleteNotification(notification.id)
                              }
                              disabled={isPending}
                              aria-label={`Delete notification: ${notification.title}`}
                              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-red-500/10 hover:text-red-600 disabled:opacity-50 dark:hover:text-red-400"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Clear confirmation */}
      {showClearConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!isPending) setShowClearConfirm(false);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="clear-notifications-title"
            aria-describedby="clear-notifications-description"
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex size-12 items-center justify-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-400">
              <AlertTriangle className="size-6" />
            </div>

            <h2
              id="clear-notifications-title"
              className="mt-4 text-lg font-semibold text-foreground"
            >
              Clear all notifications?
            </h2>

            <p
              id="clear-notifications-description"
              className="mt-2 text-xs leading-6 text-muted-foreground"
            >
              This will permanently delete all {notifications.length}{" "}
              notifications in your notification centre. This action cannot be
              undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                disabled={isPending}
                className="rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-foreground transition hover:bg-muted disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void clearAllNotifications()}
                disabled={isPending}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending && <Loader2 className="size-4 animate-spin" />}
                Clear all notifications
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
