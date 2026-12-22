---
title: 'fetchCalendarObjects'
description: "Fetch calendar objects and events (VEVENT, VTODO) within a CalDAV collection."
---

## `fetchCalendarObjects`

get all/specified calendarObjects of the passed in calendar

```ts
const objects = await fetchCalendarObjects({
  calendar: calendars[0],
  headers: {
    authorization: 'Basic x0C9uFWd9Vz8OwS0DEAtkAlj',
  },
});
```

### Arguments

- `calendar` **required**, [DAVCalendar](/types/davcalendar/) to fetch calendar objects from
- `objectUrls` calendar object urls to fetch
- `filters` [CALDAV filter element](https://datatracker.ietf.org/doc/html/rfc4791#section-9.7) in [ElementCompact](/types/elementcompact/) form
- `timeRange` time range in iso format
  - `start` start time in [ISO 8601 format](https://en.wikipedia.org/wiki/ISO_8601), format that's not in ISO 8601 will cause an error be thrown.
  - `end` end time in [ISO 8601 format](https://en.wikipedia.org/wiki/ISO_8601), format that's not in ISO 8601 will cause an error be thrown.
  - `start` must be earlier than `end`.
- `headers` request headers
- `headersToExclude` array of keys of the headers you want to exclude
- `fetchOptions` options to pass to underlying fetch function
- `fetch` custom fetch implementation
- `urlFilter` **default: function which only keeps `.ics` objects** predicate function to filter urls from the calendar objects before fetching
- `expand` whether to [expand](https://datatracker.ietf.org/doc/html/rfc4791#section-9.6.5) recurring components into individual instances. Requires `timeRange`; requests without it reject.
- `useMultiGet` **default: true** whether to use [calendarMultiGet](/caldav/calendarmultiget/) as underlying function to fetch calendar objects; if set to `false`, uses a single [calendarQuery](/caldav/calendarquery/) request instead.

:::note
Some calendar providers return objects without a `.ics` suffix (for example `http://api.xx/97ec5f81-5ecc-4505-9621-08806f6796a3` or `http://api.xx/calobj1.abc`). Pass a custom `urlFilter` to retain those objects, or set `useMultiGet: false` if the server does not support `calendar-multiget`.
:::

### Return Value

array of [DAVCalendarObject](/types/davcalendarobject/)

### Behavior

a mix of [calendarMultiGet](/caldav/calendarmultiget/) and [calendarQuery](/caldav/calendarquery/), you can specify both filters and objectUrls here.

The default query selects `VEVENT` resources. The collection URL itself and any sub-collections
are skipped automatically. For a complete collection snapshot (including extensionless resources),
pass `filters: { "comp-filter": { _attributes: { name: "VCALENDAR" } } }` and `urlFilter: () => true`.
Built-in calendar sync and account loading use this complete query.
