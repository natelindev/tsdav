---
title: 'makeCalendar'
description: "Create a new CalDAV calendar collection on the server using MKCALENDAR."
---

## `makeCalendar`

create a new calendar on target account

```ts
const result = await makeCalendar({
  url: 'https://caldav.icloud.com/12345676/calendars/c623f6be-a2d4-4c60-932a-043e67025dde/',
  props: {
    displayname: 'personal calendar',
    [`${DAVNamespaceShort.CALDAV}:calendar-description`]: 'calendar description',
  },
  headers: {
    authorization: 'Basic x0C9ueWd9Vz8OwS0DEAtkAlj',
  },
});
```

### Arguments

- `url` **required**, the target url
- `props` **required**, [CALDAV prop element](https://datatracker.ietf.org/doc/html/rfc4791#section-9.6.4) in [ElementCompact](/types/elementcompact/) form
- `depth` [DAVDepth](/types/davdepth/)
- `headers` request headers
- `headersToExclude` array of keys of the headers you want to exclude
- `fetchOptions` options to pass to underlying fetch function
- `fetch` custom fetch implementation

### Return Value

array of [DAVResponse](/types/davresponse/)

### Behavior

send a MKCALENDAR request and calendar data that creates a new calendar
