---
title: 'syncCalendars'
description: "Discover and synchronize CalDAV collections and changes with CTAG and sync-token."
---

## `syncCalendars` and `syncCalendarsDetailed`

sync local version of calendars with remote.

```ts
const { created, updated, deleted } = await syncCalendarsDetailed({
  account,
  oldCalendars: [
    {
      displayName: 'personal calendar',
      syncToken: 'HwoQEgwAAAAAAAAAAAAAAAAYARgAIhsI4pnF4erDm4CsARDdl6K9rqa9/pYBKAA=',
      ctag: '63758742166',
      url: 'https://caldav.icloud.com/123456/calendars/A5639426-B73B-4F90-86AB-D70F7F603E75/',
      objects: [
        {
          etag: '"63758758580"',
          data: 'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//ZContent.net//Zap Calendar 1.0//EN\nCALSCALE:GREGORIAN\nMETHOD:PUBLISH\nBEGIN:VEVENT\nSUMMARY:Abraham Lincoln\nUID:c7614cff-3549-4a00-9152-d25cc1fe077d\nSEQUENCE:0\nSTATUS:CONFIRMED\nTRANSP:TRANSPARENT\nRRULE:FREQ=YEARLY;INTERVAL=1;BYMONTH=2;BYMONTHDAY=12\nDTSTART:20080212\nDTEND:20080213\nDTSTAMP:20150421T141403\nCATEGORIES:U.S. Presidents,Civil War People\nLOCATION:Hodgenville, Kentucky\nGEO:37.5739497;-85.7399606\nDESCRIPTION:Born February 12, 1809\nSixteenth President (1861-1865)\n\n\n\n \nhttp://AmericanHistoryCalendar.com\nURL:http://americanhistorycalendar.com/peoplecalendar/1,328-abraham-lincol\n n\nEND:VEVENT\nEND:VCALENDAR',
          url: 'https://caldav.icloud.com/123456/calendars/A5639426-B73B-4F90-86AB-D70F7F603E75/test.ics',
        },
      ],
    },
  ],
  headers: {
    authorization: 'Basic x0C9ueWd9Vz8OwS0DEAtkAlj',
  },
});
```

### Arguments

- `oldCalendars` **required**, local version of calendars for this account (include stored [DAVCalendarObject](/types/davcalendarobject/) entries when syncing)
- `account` **required** (auto-supplied by `DAVClient` / `createDAVClient`), [DAVAccount](/types/davaccount/) to sync
- `detailedResult` deprecated, use `syncCalendarsDetailed` for the [SyncCalendarsDetailedResult](/types/synccalendarsdetailedresult/) shape instead.
- `headers` request headers
- `headersToExclude` array of keys of the headers you want to exclude
- `fetchOptions` options to pass to underlying fetch function
- `fetch` custom fetch implementation

:::note
Both functions sync objects in updated calendars. Include previously stored objects to retain
unchanged objects during incremental WebDAV sync. Newly discovered calendars contain metadata only;
fetch their objects separately.
:::

### Return Value

`syncCalendars` returns:

array of [DAVCalendar](/types/davcalendar/). Updated calendars contain synced objects; unchanged
calendars retain the supplied objects, and newly discovered calendars contain metadata only.

`syncCalendarsDetailed` returns:

an object of

- `created` array of [DAVCalendar](/types/davcalendar/) without calendar objects.
- `updated` array of [DAVCalendar](/types/davcalendar/) with synced calendar objects.
- `deleted` array of the previously supplied [DAVCalendar](/types/davcalendar/).

### Behavior

fetch the latest list of [DAVCalendar](/types/davcalendar/) from remote,

compare the provided list and the latest list to find out `created`, `updated`, and `deleted` calendars.

When using `syncCalendars`,

fetch the latest list of [DAVCalendarObject](/types/davcalendarobject/) from updated calendars using [rfc6578 webdav sync](https://datatracker.ietf.org/doc/html/rfc6578) and [calendarMultiGet](/caldav/calendarmultiget/)

return latest list of calendars with latest list of objects for `updated` calendars.

When using `syncCalendarsDetailed`,

return separate lists for `created`, `updated`, and `deleted`, with the object behavior described above.

Discovery and object-fetch failures reject before returning changes. Built-in sync queries all calendar
components, including tasks and journals, and preserves the token returned by the sync REPORT.
