# care_notifications_fe - Care FE Plugin

A CARE frontend plugin that provides in-app notifications and web push notification support. Need backend plugin [care_notifications_be](https://github.com/ohcnetwork/care_notifications_be/) enabled for this.

## Features

- **In-App Notifications** — Real-time notification feed with polling, read/unread management, and filtering
- **Web Push Notifications** — Browser push notification support via the Web Push API (VAPID)
- **Notification Bell Icon** — Nav bar icon with unread badge count
- **Filtering & Ordering** — Filter notifications by event type, resource type, facility, and read status

### Supported Notification Types

| Category | Events |
| --- | --- |
| Bookings | Confirmation, Reminder, Cancellation, Reschedule |
| Diagnostics | Report Ready |
| Service Requests | Raised, Duplicate, Repeat, Abnormal Result |
| Encounters | IP Created, Bed Transferred, Tagged, Added to Care Team, Primary Practitioner Changed, Discharged |
| Medication Stock | Near Expiry, Low Stock |
| Medication Requests | Duplicate Prescription, High-Risk Medicine |
| Deliveries | Supply Delivery Damaged / Abandoned, Delivery Order Abandoned |
| Referrals | Raised |
| Detected Issues | Issue Detected |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v22+
- A running instance of [Care Frontend](https://github.com/ohcnetwork/care_fe)

### Installation

```bash
npm install
```

### Development

Start the dev server with hot-reload (builds on file change and serves via Vite preview):

```bash
npm start
```

The plugin will be served at `http://localhost:10125`.

### Production Build

```bash
npm run build
```

The output is written to `dist/` with `remoteEntry.js` as the module federation entry point.

## Install from the CARE App Store

The App Store package installs the notifications frontend only. It needs the
[care_notifications_be](https://github.com/ohcnetwork/care_notifications_be/)
backend plugin in your CARE backend, with its web push settings set
(`WEBPUSH_VAPID_PUBLIC_KEY`, `WEBPUSH_VAPID_PRIVATE_KEY`,
`WEBPUSH_VAPID_ADMIN_EMAIL`).

1. Install and enable `care_notifications_be`, then run its migrations.
2. Check that `GET /api/care_notifications/healthz` returns `{"ok": true}`.
   The App Store uses this as the backend health check.
3. Install **CARE Notifications** from the CARE App Store.

The package is described by [`care.json`](./care.json) and built from the branch
in [`care-package.lock`](./care-package.lock). `NOTIFICATION_POLL_INTERVAL_IN_SEC`
in its `frontend.config` sets how often the inbox refreshes (default 30).

## Available Scripts

| Script | Description |
| --- | --- |
| `npm start` | Build in watch mode and serve via Vite preview |
| `npm run build` | Production build |
| `npm run lint` | Run ESLint |
| `npm run lint-fix` | Run ESLint with auto-fix |
| `npm run format` | Format code with Prettier |
| `npm run sort-locales` | Sort locale JSON files alphabetically |

## Integration with Care

```bash
{
  "url": "http://localhost:10125/assets/remoteEntry.js",
  "config": {
    "NOTIFICATION_POLL_INTERVAL": "1000"
  },
  "name": "care_notifications_fe"
}
```

This plugin uses [Module Federation](https://github.com/nicedoc/vite-plugin-federation) to expose its manifest to the Care frontend host. The manifest registers:

- **Routes** — `/facility/:facilityId/notifications` and `/facility/:facilityId/users/:user/notifications`
- **Nav Items** — Notification bell icon in the sidebar and user menu

To connect the plugin to Care, add the plugin's remote entry URL to the Care frontend configuration.

## Enabling Push Notifications

To enable browser push notifications for your device:

1. Click your **user/profile icon** in the sidebar
2. Select **Notifications** from the menu
3. Click the **Enable** button
4. Allow the browser permission prompt when asked

Once registered, you will receive push notifications even when the app is not actively open in your browser.
