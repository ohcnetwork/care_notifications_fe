import * as Tabs from "@radix-ui/react-tabs";
import { useLocation } from "@tanstack/react-router";
import { Bell, BellRing, CheckCheck, Layers } from "lucide-react";
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";

import { type DayGroup, getDayGroup } from "@/lib/dateUtils";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  Frame,
  FrameFooter,
  FrameHeader,
  FramePanel,
} from "@/components/ui/frame";
import { Skeleton } from "@/components/ui/skeleton";

import { NotificationFilters } from "@/components/notifications/NotificationFilters";
import { NotificationItem } from "@/components/notifications/NotificationItem";

import { useTranslation } from "@/hooks/useTranslation";

import {
  useInfiniteNotifications,
  useMarkRead,
  useMarkUnread,
  useUnreadCount,
} from "@/api/useNotifications";
import {
  EventType,
  InAppNotification,
  ResourceType,
} from "@/types/notification";

type Tab = "all" | "unread" | "read";

export default function NotificationsPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>("unread");
  const [eventType, setEventType] = useState("");
  const [resourceType, setResourceType] = useState("");
  const { ref, inView } = useInView();

  const EVENT_TYPE_OPTIONS = [
    {
      value: EventType.SERVICE_REQUEST_RAISED,
      label: t("service_request_raised"),
    },
    {
      value: EventType.SERVICE_REQUEST_DUPLICATE,
      label: t("service_request_duplicate"),
    },
    {
      value: EventType.SERVICE_REQUEST_REPEAT,
      label: t("service_request_repeat"),
    },
    {
      value: EventType.SERVICE_REQUEST_RESULT_ABNORMAL,
      label: t("service_request_result_abnormal"),
    },
    {
      value: EventType.DIAGNOSTIC_REPORT_READY,
      label: t("diagnostic_report_ready"),
    },
    { value: EventType.ENCOUNTER_IP_CREATED, label: t("encounter_ip_created") },
    {
      value: EventType.ENCOUNTER_BED_TRANSFERRED,
      label: t("encounter_bed_transferred"),
    },
    { value: EventType.ENCOUNTER_TAG_ADDED, label: t("encounter_tag_added") },
    {
      value: EventType.ENCOUNTER_CARE_TEAM_ADDED,
      label: t("encounter_care_team_added"),
    },
    {
      value: EventType.ENCOUNTER_PRIMARY_CHANGED,
      label: t("encounter_primary_changed"),
    },
    {
      value: EventType.ENCOUNTER_DISCHARGED,
      label: t("encounter_discharged"),
    },
    {
      value: EventType.MEDICATION_REQUEST_DUPLICATE,
      label: t("medication_request_duplicate"),
    },
    {
      value: EventType.MEDICATION_REQUEST_HIGH_RISK,
      label: t("medication_request_high_risk"),
    },
    { value: EventType.DETECTED_ISSUE_ADDED, label: t("detected_issue_added") },
    { value: EventType.REFERRAL_RAISED, label: t("referral_raised") },
    {
      value: EventType.SUPPLY_DELIVERY_DAMAGED,
      label: t("supply_delivery_damaged"),
    },
    {
      value: EventType.SUPPLY_DELIVERY_ABANDONED,
      label: t("supply_delivery_abandoned"),
    },
    {
      value: EventType.DELIVERY_ORDER_ABANDONED,
      label: t("delivery_order_abandoned"),
    },
    { value: EventType.MEDICATION_STOCK_LOW, label: t("medication_stock_low") },
    {
      value: EventType.MEDICATION_STOCK_NEAR_EXPIRY,
      label: t("medication_stock_near_expiry"),
    },
    { value: EventType.BOOKING_CONFIRMATION, label: t("booking_confirmation") },
    { value: EventType.BOOKING_REMINDER, label: t("booking_reminder") },
    { value: EventType.BOOKING_CANCELLATION, label: t("booking_cancellation") },
    { value: EventType.BOOKING_RESCHEDULE, label: t("booking_reschedule") },
  ];

  const RESOURCE_TYPE_OPTIONS = [
    { value: ResourceType.SERVICE_REQUEST, label: t("service_request") },
    { value: ResourceType.DIAGNOSTIC_REPORT, label: t("diagnostic_report") },
    { value: ResourceType.ENCOUNTER, label: t("encounter") },
    { value: ResourceType.MEDICATION_STOCK, label: t("medication_stock") },
    { value: ResourceType.MEDICATION_REQUEST, label: t("medication_request") },
    { value: ResourceType.DELIVERY_ORDER, label: t("delivery_order") },
    { value: ResourceType.REFERRAL, label: t("referral") },
    { value: ResourceType.DETECTED_ISSUE, label: t("detected_issue") },
    { value: ResourceType.BOOKING, label: t("booking") },
  ];

  // Facility id from the URL: /facility/:facilityId/notifications
  const pathname = useLocation({ select: (l) => l.pathname });
  const facilityId = pathname.match(/\/facility\/([^/]+)/)?.[1];

  const hasFilters = !!(eventType || resourceType);

  const filters = {
    ...(tab === "unread" ? { unread: true } : {}),
    ...(tab === "read" ? { unread: false } : {}),
    ...(eventType ? { event_type: eventType } : {}),
    ...(resourceType ? { resource_type: resourceType } : {}),
    ...(facilityId ? { facility: facilityId } : {}),
  };

  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteNotifications(filters);
  const { data: unreadCount = 0 } = useUnreadCount(facilityId);
  const markRead = useMarkRead();
  const markUnread = useMarkUnread();

  const notifications = data?.pages.flatMap((page) => page.results) ?? [];
  const totalCount = data?.pages[0]?.count ?? 0;

  const groups = notifications.reduce<
    { group: DayGroup; items: InAppNotification[] }[]
  >((acc, notification) => {
    const group = getDayGroup(notification.created_date);
    const last = acc[acc.length - 1];
    if (last?.group.key === group.key) last.items.push(notification);
    else acc.push({ group, items: [notification] });
    return acc;
  }, []);

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleMarkRead = (id: string) => markRead.mutate({ ids: [id] });
  const handleMarkUnread = (id: string) => markUnread.mutate({ ids: [id] });
  const handleMarkAllRead = () => {
    const unreadIds = notifications.filter((n) => !n.read_at).map((n) => n.id);
    if (unreadIds.length > 0) markRead.mutate({ ids: unreadIds });
  };
  const clearFilters = () => {
    setEventType("");
    setResourceType("");
  };

  const tabClass =
    "relative inline-flex h-[calc(100%-1px)] min-h-9 items-center justify-center gap-1.5 rounded-md border border-transparent px-2.5 py-1 text-sm font-medium whitespace-nowrap text-soft-foreground outline-none transition-all hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=active]:bg-background data-[state=active]:text-(--primary) data-[state=active]:shadow-sm md:px-2";

  return (
    <div className="care-notifications-fe-container">
      <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {t("notifications")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("notifications_description")}
          </p>
        </header>

        <Frame>
          <FrameHeader className="flex-row flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Tabs.Root value={tab} onValueChange={(v) => setTab(v as Tab)}>
                <Tabs.List className="inline-flex h-12 w-fit items-center justify-center rounded-lg bg-strong-background/60 p-0.5 text-muted-foreground ring-1 ring-border md:h-10">
                  <Tabs.Trigger value="all" className={tabClass}>
                    {t("all")}
                  </Tabs.Trigger>
                  <Tabs.Trigger value="unread" className={tabClass}>
                    {t("unread")}
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-(--primary) px-1.5 text-xs font-semibold text-(--primary-foreground)">
                        {unreadCount}
                      </span>
                    )}
                  </Tabs.Trigger>
                  <Tabs.Trigger value="read" className={tabClass}>
                    {t("read")}
                  </Tabs.Trigger>
                </Tabs.List>
              </Tabs.Root>

              <NotificationFilters
                groups={[
                  {
                    key: "event",
                    label: t("event"),
                    icon: <BellRing className="size-4" />,
                    value: eventType,
                    options: EVENT_TYPE_OPTIONS,
                    onChange: setEventType,
                  },
                  {
                    key: "resource",
                    label: t("resource"),
                    icon: <Layers className="size-4" />,
                    value: resourceType,
                    options: RESOURCE_TYPE_OPTIONS,
                    onChange: setResourceType,
                  },
                ]}
              />
            </div>

            {tab !== "read" && (
              <Button
                variant="outline"
                onClick={handleMarkAllRead}
                disabled={unreadCount === 0 || markRead.isPending}
              >
                <CheckCheck className="size-4" />
                {t("mark_all_read")}
              </Button>
            )}
          </FrameHeader>

          {isLoading || notifications.length === 0 ? (
            <FramePanel className="overflow-hidden">
              {isLoading ? (
                <ul className="divide-y divide-border" aria-busy>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <li key={i} className="flex items-start gap-3 px-4 py-3">
                      <Skeleton className="h-4 w-10 shrink-0" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 px-4 py-14 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-muted">
                    <Bell className="size-6 text-muted-foreground" />
                  </span>
                  <p className="text-sm font-medium">
                    {hasFilters
                      ? t("no_matching_notifications")
                      : tab === "unread"
                        ? t("all_caught_up")
                        : t("no_notifications_yet")}
                  </p>
                  {hasFilters && (
                    <Button variant="outline" size="sm" onClick={clearFilters}>
                      {t("clear_filters")}
                    </Button>
                  )}
                </div>
              )}
            </FramePanel>
          ) : (
            groups.map(({ group, items }) => (
              <section key={group.key}>
                <h2 className="px-2 pt-2 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {group.kind === "today"
                    ? t("today")
                    : group.kind === "yesterday"
                      ? t("yesterday")
                      : group.label}
                </h2>
                <FramePanel className="overflow-hidden">
                  <ul className="divide-y divide-border">
                    {items.map((notification) => (
                      <NotificationItem
                        key={notification.id}
                        notification={notification}
                        onMarkRead={handleMarkRead}
                        onMarkUnread={handleMarkUnread}
                      />
                    ))}
                  </ul>
                </FramePanel>
              </section>
            ))
          )}

          {notifications.length > 0 && (
            <FrameFooter className="flex-row items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                {t("showing_count", {
                  count: notifications.length,
                  total: totalCount,
                })}
              </p>
              {hasNextPage && (
                <div ref={ref}>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isFetchingNextPage}
                    onClick={() => fetchNextPage()}
                    className={cn(isFetchingNextPage && "animate-pulse")}
                  >
                    {t("load_more")}
                  </Button>
                </div>
              )}
            </FrameFooter>
          )}
        </Frame>
      </div>
    </div>
  );
}
