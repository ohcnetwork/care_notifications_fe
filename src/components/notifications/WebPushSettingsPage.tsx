import { WebPushSettings } from "@/components/notifications/WebPushSettings";

import { useTranslation } from "@/hooks/useTranslation";

export default function WebPushSettingsPage() {
  const { t } = useTranslation();

  return (
    <div className="care-notifications-fe-container">
      <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {t("notification_settings")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("notification_settings_description")}
          </p>
        </header>
        <WebPushSettings />
      </div>
    </div>
  );
}
