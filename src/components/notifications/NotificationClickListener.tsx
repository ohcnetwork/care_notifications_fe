import { useNotificationClickNavigation } from "@/hooks/useNotificationClickNavigation";

/** Renders nothing. Handles push notification click deep-linking app-wide. */
export default function NotificationClickListener() {
  useNotificationClickNavigation();
  return null;
}
