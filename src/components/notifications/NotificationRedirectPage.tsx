import { useQuery } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useRef } from "react";

import {
  resolveNotificationPath,
  runNotificationClickAction,
  waitForNotificationHandler,
} from "@/lib/notificationRegistry";
import { query } from "@/lib/request";

import { useTranslation } from "@/hooks/useTranslation";

import notificationRoutes from "@/api/routes";
import { NOTIFICATIONS_QUERY_KEY, useMarkRead } from "@/api/useNotifications";
import { InAppNotification } from "@/types/notification";

function fallbackPath(notification?: InAppNotification) {
  return notification?.facility_id
    ? `/facility/${notification.facility_id}/notifications`
    : "/";
}

// A push carries `<event_type>:<resource_id>` as its tag, not a notification id.
function parsePushTag(id: string) {
  const i = id.lastIndexOf(":");
  return i > 0
    ? { eventType: id.slice(0, i), resourceId: id.slice(i + 1) }
    : null;
}

/**
 * Target of a push notification click: care_fe's service worker opens
 * `/notifications/<id>` in a new tab, where `id` is a notification id or the
 * push tag `<event_type>:<resource_id>`. Loads the notification, marks it read
 * and replaces this page with the notification's deep link.
 */
export default function NotificationRedirectPage({ id }: { id: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const markRead = useMarkRead();
  const handled = useRef(false);
  const tag = parsePushTag(id);

  const byId = useQuery({
    queryKey: [NOTIFICATIONS_QUERY_KEY, "detail", id],
    queryFn: query(notificationRoutes.getNotification, {
      pathParams: { external_id: id },
      silent: true,
    }),
    enabled: !tag,
    retry: false,
  });

  const byTag = useQuery({
    queryKey: [NOTIFICATIONS_QUERY_KEY, "push-tag", id],
    queryFn: query(notificationRoutes.listNotifications, {
      queryParams: {
        event_type: tag?.eventType,
        resource_id: tag?.resourceId,
        ordering: "-created_date",
        limit: 1,
      },
      silent: true,
    }),
    enabled: !!tag,
    retry: false,
  });

  const notification = tag ? byTag.data?.results[0] : byId.data;
  const isError = tag
    ? byTag.isError || (byTag.isSuccess && !notification)
    : byId.isError;

  useEffect(() => {
    if (handled.current || (!notification && !isError)) return;
    handled.current = true;

    if (!notification) {
      void router.navigate({ href: "/", replace: true });
      return;
    }

    if (!notification.read_at) markRead.mutate({ ids: [notification.id] });

    void (async () => {
      // Handlers of other plugins may register after this page loads.
      await waitForNotificationHandler(notification.resource_type);
      // Non-URL actions (e.g. answering an in-app call) take priority.
      const handledByAction = runNotificationClickAction(notification);
      const href = handledByAction
        ? fallbackPath(notification)
        : resolveNotificationPath(notification) || fallbackPath(notification);
      await router.navigate({ href, replace: true });
    })().catch((err) => {
      console.warn("Failed to open notification", err);
    });
  }, [notification, isError, router, markRead]);

  return (
    <div className="care-notifications-fe-container">
      <div
        role="status"
        className="flex h-full min-h-48 items-center justify-center gap-2 text-sm text-muted-foreground"
      >
        <Loader2 className="size-4 animate-spin" aria-hidden />
        {t("opening_notification")}
      </div>
    </div>
  );
}
