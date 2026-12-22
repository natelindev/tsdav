---
title: 'DAVCalendar'
description: "TypeScript type definition for DAVCalendar representing a CalDAV calendar collection."
---

```ts
export type DAVCalendar = {
  components?: string[];
  timezone?: string;
  projectedProps?: Record<string, unknown>;
  calendarColor?: string;
} & DAVCollection;
```

Alias of [DAVCollection](/types/davcollection/) with:

- `timezone` — iCalendar `VTIMEZONE` component string returned by `CALDAV:calendar-timezone`
- `components` — array of supported calendar components defined in [RFC 5545](https://datatracker.ietf.org/doc/html/rfc5545#section-3.6) (for example `VEVENT`, `VTODO`, `VJOURNAL`)
- `calendarColor` — Apple CalDAV `calendar-color` property value (for example `#ff0000ff`)
- `projectedProps` — object of additional custom properties projected by passing `props` and `projectedProps` to [fetchCalendars](/caldav/fetchcalendars/)
