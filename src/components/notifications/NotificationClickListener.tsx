import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

/**
 * Handles a push notification click while the app is open: care_fe's service
 * worker focuses the window and posts the push payload here, so the page
 * changes with the router instead of a reload.
 */
export default function NotificationClickListener() {
  const router = useRouter();

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type !== "NOTIFICATION_CLICK") return;
      const tag = event.data.data?.external_id;
      if (typeof tag !== "string" || !tag) return;
      void router.navigate({
        href: `/notifications/${encodeURIComponent(tag)}`,
      });
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () =>
      navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [router]);

  return null;
}
