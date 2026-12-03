import { Bell } from "lucide-react";
import { lazy } from "react";

import NotificationBellIcon from "./components/notifications/NotificationBellIcon";
import { registerBuiltinNotificationHandlers } from "./lib/builtinNotificationHandlers";
import { initNotificationRegistryBridge } from "./lib/notificationRegistry";
import routes from "./routes";

const NotificationClickListener = lazy(
  () => import("./components/notifications/NotificationClickListener"),
);

// Set up the handler registry (built-ins + bridge for other plugins)
registerBuiltinNotificationHandlers();
initNotificationRegistryBridge();

const manifest = {
  plugin: "care-notifications-fe",
  routes,
  extends: [],
  components: { GlobalMount: NotificationClickListener },
  navItems: [
    {
      name: "Notifications",
      url: "notifications",
      icon: <NotificationBellIcon />,
    },
  ],
  userNavItems: [
    {
      name: "Notifications",
      url: "notifications",
      icon: <Bell />,
    },
  ],
  devices: [],
};

export default manifest;
