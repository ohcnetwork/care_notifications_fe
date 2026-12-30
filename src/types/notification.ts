export enum ResourceType {
  BOOKING = "booking",
  DIAGNOSTIC_REPORT = "diagnostic_report",
  SERVICE_REQUEST = "service_request",
  ENCOUNTER = "encounter",
  MEDICATION_STOCK = "medication_stock",
  DELIVERY_ORDER = "delivery_order",
  REFERRAL = "referral",
  MEDICATION_REQUEST = "medication_request",
  DETECTED_ISSUE = "detected_issue",
}

export enum EventType {
  BOOKING_CONFIRMATION = "booking_confirmation",
  BOOKING_REMINDER = "booking_reminder",
  BOOKING_CANCELLATION = "booking_cancellation",
  BOOKING_RESCHEDULE = "booking_reschedule",
  DIAGNOSTIC_REPORT_READY = "diagnostic_report_ready",
  SERVICE_REQUEST_RAISED = "service_request_raised",
  ENCOUNTER_IP_CREATED = "encounter_ip_created",
  ENCOUNTER_BED_TRANSFERRED = "encounter_bed_transferred",
  ENCOUNTER_TAG_ADDED = "encounter_tag_added",
  ENCOUNTER_CARE_TEAM_ADDED = "encounter_care_team_added",
  ENCOUNTER_PRIMARY_CHANGED = "encounter_primary_changed",
  ENCOUNTER_DISCHARGED = "encounter_discharged",
  MEDICATION_STOCK_NEAR_EXPIRY = "medication_stock_near_expiry",
  MEDICATION_STOCK_LOW = "medication_stock_low",
  SUPPLY_DELIVERY_DAMAGED = "supply_delivery_damaged",
  SUPPLY_DELIVERY_ABANDONED = "supply_delivery_abandoned",
  DELIVERY_ORDER_ABANDONED = "delivery_order_abandoned",
  REFERRAL_RAISED = "referral_raised",
  SERVICE_REQUEST_DUPLICATE = "service_request_duplicate",
  SERVICE_REQUEST_REPEAT = "service_request_repeat",
  SERVICE_REQUEST_RESULT_ABNORMAL = "service_request_result_abnormal",
  MEDICATION_REQUEST_DUPLICATE = "medication_request_duplicate",
  MEDICATION_REQUEST_HIGH_RISK = "medication_request_high_risk",
  DETECTED_ISSUE_ADDED = "detected_issue_added",
}

export interface NotificationRecipient {
  id: string;
  first_name: string;
  last_name: string;
  username: string;
}

export interface InAppNotification {
  id: string;
  /** Opaque strings — plugins may define their own types (see notificationRegistry). */
  event_type: string;
  resource_type: string;
  resource_id: string;
  facility_id: string | null;
  title: string;
  body: string;
  payload: Record<string, string>;
  read_at: string | null;
  created_date: string;
  modified_date: string;
  recipient: NotificationRecipient | null;
}

export interface NotificationFilters {
  event_type?: string;
  resource_type?: string;
  resource_id?: string;
  facility?: string;
  unread?: boolean;
  offset?: number;
  limit?: number;
  ordering?: string;
}

export interface MarkReadRequest {
  ids: string[];
}

export interface MarkReadResponse {
  updated: number;
}

// Web Push types
export interface WebPushSubscription {
  id: string;
  endpoint: string;
  created_date: string;
}

export interface WebPushSubscriptionRequest {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface WebPushUnsubscribeRequest {
  endpoint: string;
}

export interface WebPushUnsubscribeResponse {
  deleted: number;
}

export interface VapidPublicKeyResponse {
  public_key: string;
}
