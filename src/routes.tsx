import { lazy } from "react";

const NotificationsPage = lazy(
  () => import("@/components/notifications/NotificationsPage"),
);

const NotificationRedirectPage = lazy(
  () => import("@/components/notifications/NotificationRedirectPage"),
);

const WebPushSettingsPage = lazy(
  () => import("@/components/notifications/WebPushSettingsPage"),
);

const routes = {
  // Opened by care_fe's service worker when a push notification is clicked.
  "/notifications/:id": ({ id }: { id: string }) => (
    <NotificationRedirectPage id={id} />
  ),
  "/facility/:facilityId/notifications": () => <NotificationsPage />,
  "/facility/:facilityId/users/:user/notifications": () => (
    <WebPushSettingsPage />
  ),
};

export default routes;
