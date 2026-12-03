import { BellRing, Loader2, MonitorSmartphone } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";

import { useTranslation } from "@/hooks/useTranslation";

import {
  PushPermissionState,
  getCurrentPushSubscription,
  getPushPermissionState,
  subscribeToPush,
  useSubscribeWebPush,
  useUnsubscribeWebPush,
  useVapidPublicKey,
  useWebPushSubscriptions,
} from "@/api/useWebPush";

export function WebPushSettings() {
  const { t } = useTranslation();
  const [permissionState, setPermissionState] = useState<PushPermissionState>(
    getPushPermissionState,
  );
  const [currentEndpoint, setCurrentEndpoint] = useState<string | null>(null);
  const [isToggling, setIsToggling] = useState(false);

  const { data: vapidData } = useVapidPublicKey();
  const { data: subscriptions } = useWebPushSubscriptions();
  const subscribe = useSubscribeWebPush();
  const unsubscribe = useUnsubscribeWebPush();

  const isSubscribed =
    currentEndpoint != null &&
    subscriptions?.results.some((s) => s.endpoint === currentEndpoint);

  useEffect(() => {
    getCurrentPushSubscription().then((sub) => {
      setCurrentEndpoint(sub?.endpoint ?? null);
    });
  }, []);

  const handleEnable = async () => {
    if (!vapidData?.public_key) return;
    setIsToggling(true);
    try {
      const permission = await Notification.requestPermission();
      setPermissionState(permission as PushPermissionState);
      if (permission !== "granted") {
        setIsToggling(false);
        return;
      }

      const subscriptionData = await subscribeToPush(vapidData.public_key);
      subscribe.mutate(subscriptionData);
      setCurrentEndpoint(subscriptionData.endpoint);
    } catch (err) {
      console.error("Failed to subscribe to push:", err);
    } finally {
      setIsToggling(false);
    }
  };

  const handleDisable = async () => {
    if (!currentEndpoint) return;
    setIsToggling(true);
    try {
      unsubscribe.mutate({ endpoint: currentEndpoint });
      const sub = await getCurrentPushSubscription();
      if (sub) await sub.unsubscribe();
      setCurrentEndpoint(null);
    } catch (err) {
      console.error("Failed to unsubscribe from push:", err);
    } finally {
      setIsToggling(false);
    }
  };

  if (permissionState === "unsupported") {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/50 p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
          <MonitorSmartphone className="size-5 text-muted-foreground" />
        </span>
        <div>
          <p className="text-sm font-medium">{t("push_notifications")}</p>
          <p className="text-sm text-muted-foreground">
            {t("not_supported_in_browser")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-4 text-card-foreground">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-md",
              isSubscribed ? "bg-green-100 dark:bg-green-950" : "bg-muted",
            )}
          >
            <BellRing
              className={cn(
                "size-5",
                isSubscribed
                  ? "text-green-700 dark:text-green-400"
                  : "text-muted-foreground",
              )}
            />
          </span>
          <div>
            <p className="text-sm font-medium">{t("push_notifications")}</p>
            <p className="text-sm text-muted-foreground">
              {isSubscribed
                ? t("receiving_push_on_device")
                : permissionState === "denied"
                  ? t("blocked_by_browser")
                  : t("get_notified_when_care_not_open")}
            </p>
          </div>
        </div>

        {permissionState !== "denied" && (
          <Button
            variant={isSubscribed ? "outline" : "primary"}
            size="sm"
            disabled={isToggling}
            onClick={isSubscribed ? handleDisable : handleEnable}
          >
            {isToggling && <Loader2 className="size-3 animate-spin" />}
            {isSubscribed ? t("disable") : t("enable")}
          </Button>
        )}
      </div>

      {subscriptions && subscriptions.results.length > 0 && (
        <p className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
          {t("active_devices", { count: subscriptions.results.length })}
        </p>
      )}
    </div>
  );
}
