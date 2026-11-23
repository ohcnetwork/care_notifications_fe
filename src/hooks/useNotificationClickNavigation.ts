import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

import {
  resolveNotificationPath,
  runNotificationClickAction,
  waitForNotificationHandler,
} from "@/lib/notificationRegistry";

interface NotificationClickData {
  resource_type?: string;
  resource_id?: string;
  facility_id?: string;
  event_type?: string;
  payload?: Record<string, unknown>;
}

// Provided by care_fe's notification click handoff (src/lib/notificationClick.ts).
const NOTIFICATION_CLICK_EVENT = "care:notification-click";

declare global {
  interface Window {
    __CARE_PENDING_NOTIFICATION_CLICK__?: Record<string, unknown> | null;
  }
}

/**
 * Deep-links to the page of a clicked push notification. care_fe hands over
 * the payload as a pending value when the click happened before this hook
 * mounted, and as a `care:notification-click` event afterwards.
 *
 * Uses care_fe's router, which the host shares with plugins, so navigation is
 * client-side and keeps the state of the open page.
 */
export function useNotificationClickNavigation() {
  const router = useRouter();

  useEffect(() => {
    const resolveAndNavigate = async (data: NotificationClickData) => {
      // Plugins load in parallel; wait briefly for the owning handler to register
      if (data.resource_type) {
        await waitForNotificationHandler(data.resource_type);
      }

      const target = {
        resource_type: data.resource_type || "",
        resource_id: data.resource_id || "",
        facility_id: data.facility_id,
        event_type: data.event_type,
        payload: (data.payload as Record<string, string>) || {},
      };

      // Non-URL actions (e.g. answering an in-app call) take priority
      if (runNotificationClickAction(target)) return;

      const fallback = data.facility_id
        ? `/facility/${data.facility_id}/notifications`
        : "/";

      await router.navigate({
        href: resolveNotificationPath(target) || fallback,
      });
    };

    const consume = (data?: Record<string, unknown> | null) => {
      window.__CARE_PENDING_NOTIFICATION_CLICK__ = null;
      if (!data) return;
      resolveAndNavigate(data as NotificationClickData).catch((err) =>
        console.warn("Failed to handle notification click", err),
      );
    };

    const onClick = (event: Event) =>
      consume((event as CustomEvent<Record<string, unknown>>).detail);

    window.addEventListener(NOTIFICATION_CLICK_EVENT, onClick);
    consume(window.__CARE_PENDING_NOTIFICATION_CLICK__);
    return () => window.removeEventListener(NOTIFICATION_CLICK_EVENT, onClick);
  }, [router]);
}
