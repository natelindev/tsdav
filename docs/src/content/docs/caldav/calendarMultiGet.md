---
title: 'calendarMultiGet'
description: "Retrieve specific calendar objects in bulk using RFC 4791 calendar-multiget REPORT."
---

## `calendarMultiGet`

calendarMultiGet is used to retrieve specific calendar object resources from within a collection.

If the Request-URI is a calendar object resource. This method is similar to the [calendarQuery](/caldav/calendarquery/), except that it takes a list of calendar object urls, instead of a filter, to determine which calendar objects to return.

```ts
// fetch 2 specific objects from one calendar
const calendarObjects = await calendarMultiGet({
  url: 'https://caldav.icloud.com/1234567/calendars/personal/',
  props: {
    [`${DAVNamespaceShort.DAV}:getetag`]: {},
    [`${DAVNamespaceShort.CALDAV}:calendar-data`]: {},
  },
  objectUrls: [
    'https://caldav.icloud.com/1234567/calendars/personal/1.ics',
    'https://caldav.icloud.com/1234567/calendars/personal/2.ics',
  ],
  depth: '1',
  headers: {
    authorization: 'Basic x0C9ueWd9Vz8OwS0DEAtkAlj',
  },
});
```

### Arguments

- `url` **required**, url of CalDAV collection
- `props` **required**, [CALDAV prop element](https://datatracker.ietf.org/doc/html/rfc4791#section-9.6.4) in [ElementCompact](/types/elementcompact/) form
- `depth` **required**, [DAVDepth](/types/davdepth/) of the request
- `objectUrls` urls of calendar objects to get
- `filters` [CALDAV filter element](https://datatracker.ietf.org/doc/html/rfc4791#section-9.7) in [ElementCompact](/types/elementcompact/) form
- `timezone` timezone of the calendar
- `headers` request headers
- `headersToExclude` array of keys of the headers you want to exclude
- `fetchOptions` options to pass to underlying fetch function
- `fetch` custom fetch implementation

### Return Value

array of [DAVResponse](/types/davresponse/)

### Behavior

send `caldav:calendar-multiget` REPORT request and parse the response xml into an array of [DAVResponse](/types/davresponse/).
