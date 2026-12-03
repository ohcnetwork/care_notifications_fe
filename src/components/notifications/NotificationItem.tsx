import { useRouter } from "@tanstack/react-router";
import { Check, Undo2 } from "lucide-react";

import { formatShortAge } from "@/lib/dateUtils";
import {
  type NotificationTone,
  getNotificationHandler,
  resolveNotificationIcon,
  resolveNotificationLabel,
  resolveNotificationPath,
  resolveNotificationTone,
  runNotificationClickAction,
} from "@/lib/notificationRegistry";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";

import { useTranslation } from "@/hooks/useTranslation";

import { InAppNotification } from "@/types/notification";

const TONE_CLASS: Record<NotificationTone, string> = {
  info: "border-blue-300 bg-blue-100 text-blue-900 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200",
  success:
    "border-green-300 bg-green-100 text-green-900 dark:border-green-800 dark:bg-green-950 dark:text-green-200",
  warning:
    "border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100",
  danger:
    "border-red-300 bg-red-100 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-200",
  neutral: "border-border bg-muted text-foreground",
};

export function getResourceLabel(resourceType: string) {
  return resolveNotificationLabel(resourceType);
}

interface NotificationItemProps {
  notification: InAppNotification;
  onMarkRead?: (id: string) => void;
  onMarkUnread?: (id: string) => void;
}

export function NotificationItem({
  notification,
  onMarkRead,
  onMarkUnread,
}: NotificationItemProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const isUnread = !notification.read_at;
  const deepLink = resolveNotificationPath(notification);
  const hasClickAction = !!getNotificationHandler(notification.resource_type)
    ?.onClick;
  const isActionable = !!deepLink || hasClickAction;

  const handleClick = () => {
    const handledByAction = runNotificationClickAction(notification);
    if (!handledByAction && !deepLink) return;
    if (isUnread) onMarkRead?.(notification.id);
    if (!handledByAction && deepLink) void router.navigate({ href: deepLink });
  };

  const eventLabel = t(notification.event_type, {
    defaultValue: t(getResourceLabel(notification.resource_type)),
  });
  const badge = (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm font-medium",
        TONE_CLASS[resolveNotificationTone(notification)],
      )}
    >
      {resolveNotificationIcon(notification)}
      {eventLabel}
    </span>
  );

  const content = (
    <>
      <span className="w-10 shrink-0 pt-0.5 text-sm text-muted-foreground tabular-nums">
        <time dateTime={notification.created_date}>
          {formatShortAge(notification.created_date)}
        </time>
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block text-sm leading-snug break-words",
            isUnread ? "font-semibold" : "font-medium text-foreground/80",
          )}
        >
          {notification.title}
        </span>
        {notification.body && (
          <span className="mt-0.5 block text-sm break-words text-muted-foreground">
            {notification.body}
          </span>
        )}
        <span className="mt-2 block md:hidden">{badge}</span>
      </span>
      <span className="hidden md:inline-flex">{badge}</span>
    </>
  );

  const rowClass = "flex min-w-0 flex-1 items-start gap-3 py-3 pr-2 text-left";

  return (
    <li className="flex items-start transition-colors hover:bg-muted/50">
      <span
        aria-hidden
        className="relative mt-[21px] mr-3 ml-4 inline-flex size-1.5 shrink-0"
      >
        {isUnread ? (
          <>
            <span className="absolute inline-flex size-1.5 animate-ping rounded-full bg-(--primary)/60 motion-reduce:hidden" />
            <span className="relative inline-flex size-1.5 rounded-full bg-(--primary)" />
          </>
        ) : (
          <span className="inline-flex size-1.5 rounded-full bg-muted-foreground/40" />
        )}
      </span>
      {isActionable ? (
        <button
          type="button"
          onClick={handleClick}
          className={cn(
            rowClass,
            "cursor-pointer rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          )}
        >
          {content}
        </button>
      ) : (
        <div className={rowClass}>{content}</div>
      )}
      <div className="flex shrink-0 items-center self-center pr-3">
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground"
          onClick={() =>
            isUnread
              ? onMarkRead?.(notification.id)
              : onMarkUnread?.(notification.id)
          }
          title={isUnread ? t("mark_as_read") : t("mark_as_unread")}
          aria-label={isUnread ? t("mark_as_read") : t("mark_as_unread")}
        >
          {isUnread ? <Check /> : <Undo2 />}
        </Button>
      </div>
    </li>
  );
}
