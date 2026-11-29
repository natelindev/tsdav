---
title: 'SyncCalendarsDetailedResult'
description: 'Return type of syncCalendarsDetailed and syncCalendars with detailedResult: true.'
---

```ts
export type SyncCalendarsDetailedResult = {
  created: DAVCalendar[];
  updated: DAVCalendar[];
  deleted: DAVCalendar[];
};
```

Returned by [syncCalendars](/caldav/synccalendars/) (`syncCalendarsDetailed`):

- `created` — Newly discovered [DAVCalendar](/types/davcalendar/) collections (metadata only).
- `updated` — Modified [DAVCalendar](/types/davcalendar/) collections with their synced `objects`, `ctag`, and `syncToken`.
- `deleted` — Previously stored local [DAVCalendar](/types/davcalendar/) collections no longer present on the server.
