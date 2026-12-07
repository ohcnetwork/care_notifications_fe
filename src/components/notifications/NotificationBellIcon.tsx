import { useLocation } from "@tanstack/react-router";

import { useUnreadCount } from "@/api/useNotifications";

/** Duotone bell matching care_fe's FacilitySidebarIcon artwork (16x16, muted + solid layers). */
function DuotoneBell({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={`size-4 shrink-0 text-soft-foreground [--sidebar-icon-muted-opacity:0.32] dark:[--sidebar-icon-muted-opacity:0.5] in-data-[active=true]:text-primary in-data-[icon-active=true]:text-primary ${className ?? ""}`}
    >
      <path
        opacity="var(--sidebar-icon-muted-opacity, 0.32)"
        d="M8 1.75C5.37 1.75 3.75 3.7 3.75 6.1V8.2C3.75 9 3.4 9.7 2.9 10.3L2.5 10.8C2.2 11.2 2.5 11.75 3 11.75H13C13.5 11.75 13.8 11.2 13.5 10.8L13.1 10.3C12.6 9.7 12.25 9 12.25 8.2V6.1C12.25 3.7 10.63 1.75 8 1.75Z"
      />
      <path d="M8 0.75C8.55 0.75 9 1.2 9 1.75C9 2.3 8.55 2.75 8 2.75C7.45 2.75 7 2.3 7 1.75C7 1.2 7.45 0.75 8 0.75Z" />
      <path d="M2.5 10.25H13.5C14.05 10.25 14.5 10.7 14.5 11.25C14.5 11.8 14.05 12.25 13.5 12.25H2.5C1.95 12.25 1.5 11.8 1.5 11.25C1.5 10.7 1.95 10.25 2.5 10.25Z" />
      <path d="M6 13C6 13 6.8 13 8 13C9.2 13 10 13 10 13C10 14.1 9.1 15 8 15C6.9 15 6 14.1 6 13Z" />
    </svg>
  );
}

/**
 * Bell icon for the nav item that shows a dot indicator
 * whenever there are unread notifications.
 */
export default function NotificationBellIcon() {
  const pathname = useLocation({ select: (l) => l.pathname });
  const facilityId = pathname.match(/\/facility\/([^/]+)/)?.[1];

  const { data: unreadCount = 0 } = useUnreadCount(facilityId);
  const hasUnread = unreadCount > 0;

  return (
    <span className="care-notifications-fe-container relative inline-flex">
      <DuotoneBell className={hasUnread ? "animate-bell-shake" : ""} />
      {hasUnread && (
        <span aria-label={`${unreadCount} unread notifications`}>
          <span className="absolute inline-flex size-1.5 right-0.5 -top-0.5 animate-bell-pulse rounded-full bg-red-500" />
        </span>
      )}
    </span>
  );
}
