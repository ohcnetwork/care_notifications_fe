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

/**
 * Target of a push notification click: care_fe's service worker opens
 * `/notifications/<external_id>` in a new tab. Loads the notification, marks
 * it read and replaces this page with the notification's deep link.
 */
export default function NotificationRedirectPage({ id }: { id: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const markRead = useMarkRead();
  const handled = useRef(false);

  const { data: notification, isError } = useQuery({
    queryKey: [NOTIFICATIONS_QUERY_KEY, "detail", id],
    queryFn: query(notificationRoutes.getNotification, {
      pathParams: { external_id: id },
      silent: true,
    }),
    retry: false,
  });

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
    <div
      role="status"
      className="flex h-full min-h-48 items-center justify-center gap-2 text-sm text-gray-500"
    >
      <Loader2 className="size-4 animate-spin" aria-hidden />
      {t("opening_notification")}
    </div>
  );
}
