import {
  Bell,
  CalendarCheck,
  CalendarX,
  ClipboardList,
  Copy,
  FlaskConical,
  Hospital,
  LogOut,
  PackageOpen,
  PackageX,
  Pill,
  Send,
  ShieldAlert,
  Tag,
  Timer,
  TriangleAlert,
  Truck,
  UserCheck,
  UserPlus,
} from "lucide-react";

import { EventType } from "@/types/notification";

import {
  NotificationHandler,
  registerNotificationHandlers,
} from "./notificationRegistry";

/**
 * Handlers for the notification types shipped by care itself, registered
 * through the same registry other plugins use.
 */
const builtinHandlers: NotificationHandler[] = [
  {
    resourceType: "booking",
    defaultTone: "info",
    tones: {
      [EventType.BOOKING_CONFIRMATION]: "success",
      [EventType.BOOKING_CANCELLATION]: "danger",
      [EventType.BOOKING_RESCHEDULE]: "warning",
    },
    label: "booking",
    defaultIcon: <Bell className="size-4" />,
    icons: {
      [EventType.BOOKING_CONFIRMATION]: <CalendarCheck className="size-4" />,
      [EventType.BOOKING_CANCELLATION]: <CalendarX className="size-4" />,
      [EventType.BOOKING_RESCHEDULE]: <CalendarCheck className="size-4" />,
      [EventType.BOOKING_REMINDER]: <Bell className="size-4" />,
    },
  },
  {
    resourceType: "encounter",
    tones: {
      [EventType.ENCOUNTER_TAG_ADDED]: "danger",
      [EventType.ENCOUNTER_DISCHARGED]: "success",
    },
    label: "encounter",
    defaultIcon: <Hospital className="size-4" />,
    icons: {
      [EventType.ENCOUNTER_TAG_ADDED]: <Tag className="size-4" />,
      [EventType.ENCOUNTER_CARE_TEAM_ADDED]: <UserPlus className="size-4" />,
      [EventType.ENCOUNTER_PRIMARY_CHANGED]: <UserCheck className="size-4" />,
      [EventType.ENCOUNTER_DISCHARGED]: <LogOut className="size-4" />,
    },
    path: ({ facility_id, resource_id, payload }) =>
      facility_id && payload?.patient_id
        ? `/facility/${facility_id}/patient/${payload.patient_id}/encounter/${resource_id}/updates`
        : null,
  },
  {
    resourceType: "service_request",
    tones: {
      [EventType.SERVICE_REQUEST_DUPLICATE]: "warning",
      [EventType.SERVICE_REQUEST_REPEAT]: "warning",
      [EventType.SERVICE_REQUEST_RESULT_ABNORMAL]: "danger",
    },
    label: "service_request",
    defaultIcon: <ClipboardList className="size-4" />,
    icons: {
      [EventType.SERVICE_REQUEST_DUPLICATE]: <Copy className="size-4" />,
      [EventType.SERVICE_REQUEST_REPEAT]: <Copy className="size-4" />,
      [EventType.SERVICE_REQUEST_RESULT_ABNORMAL]: (
        <TriangleAlert className="size-4" />
      ),
    },
    path: ({ facility_id, resource_id, payload }) => {
      if (!facility_id) return null;
      // Abnormal-result alerts open the report that holds the flagged values.
      if (payload?.patient_id && payload?.diagnostic_report_id)
        return `/facility/${facility_id}/patient/${payload.patient_id}/diagnostic_reports/${payload.diagnostic_report_id}`;
      return `/facility/${facility_id}/service_requests/${resource_id}`;
    },
  },
  {
    resourceType: "diagnostic_report",
    defaultTone: "success",
    label: "diagnostic_report",
    defaultIcon: <FlaskConical className="size-4" />,
    path: ({ facility_id, resource_id, payload }) =>
      facility_id && payload?.patient_id
        ? `/facility/${facility_id}/patient/${payload.patient_id}/diagnostic_reports/${resource_id}`
        : null,
  },
  {
    resourceType: "medication_stock",
    tones: {
      [EventType.MEDICATION_STOCK_LOW]: "danger",
      [EventType.MEDICATION_STOCK_NEAR_EXPIRY]: "warning",
    },
    label: "medication_stock",
    icons: {
      [EventType.MEDICATION_STOCK_LOW]: <PackageOpen className="size-4" />,
      [EventType.MEDICATION_STOCK_NEAR_EXPIRY]: <Timer className="size-4" />,
    },
    path: ({ facility_id, payload }) =>
      facility_id && payload?.location_id
        ? `/facility/${facility_id}/locations/${payload.location_id}/inventory/summary`
        : null,
  },
  {
    resourceType: "delivery_order",
    tones: {
      [EventType.SUPPLY_DELIVERY_DAMAGED]: "danger",
      [EventType.SUPPLY_DELIVERY_ABANDONED]: "warning",
      [EventType.DELIVERY_ORDER_ABANDONED]: "warning",
    },
    label: "delivery_order",
    defaultIcon: <Truck className="size-4" />,
    icons: {
      [EventType.SUPPLY_DELIVERY_DAMAGED]: <PackageX className="size-4" />,
    },
    path: ({ facility_id, resource_id, payload }) => {
      if (!facility_id || !payload?.location_id) return null;
      const base = `/facility/${facility_id}/locations/${payload.location_id}/inventory`;
      return payload.order_kind === "internal"
        ? `${base}/internal/receive/deliveries/${resource_id}`
        : `${base}/external/deliveries/incoming/${resource_id}`;
    },
  },
  {
    resourceType: "referral",
    label: "referral",
    defaultIcon: <Send className="size-4" />,
    path: ({ resource_id }) => `/referrals/${resource_id}`,
  },
  {
    resourceType: "medication_request",
    tones: {
      [EventType.MEDICATION_REQUEST_DUPLICATE]: "warning",
      [EventType.MEDICATION_REQUEST_HIGH_RISK]: "danger",
    },
    label: "medication_request",
    defaultIcon: <Pill className="size-4" />,
    icons: {
      [EventType.MEDICATION_REQUEST_HIGH_RISK]: (
        <ShieldAlert className="size-4" />
      ),
    },
    path: ({ facility_id, payload }) =>
      facility_id && payload?.patient_id && payload?.encounter_id
        ? `/facility/${facility_id}/patient/${payload.patient_id}/encounter/${payload.encounter_id}/medicines`
        : null,
  },
  {
    resourceType: "detected_issue",
    defaultTone: "warning",
    label: "detected_issue",
    defaultIcon: <TriangleAlert className="size-4" />,
    path: ({ facility_id, resource_id, payload }) =>
      facility_id && payload?.patient_id && payload?.encounter_id
        ? `/facility/${facility_id}/patient/${payload.patient_id}/encounter/${payload.encounter_id}/detected_issues?issue=${resource_id}`
        : null,
  },
];

export function registerBuiltinNotificationHandlers(): void {
  registerNotificationHandlers(builtinHandlers);
}
