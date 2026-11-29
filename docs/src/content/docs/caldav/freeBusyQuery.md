---
title: 'freeBusyQuery'
description: "Perform free-busy scheduling queries against CalDAV collections using RFC 4791."
---

## `freeBusyQuery`

query free busy data on calendar

:::caution
Support depends on the server. Check its supported reports and provider documentation before use.
:::

```ts
import { freeBusyQuery } from 'tsdav';

const result = await freeBusyQuery({
  url: 'https://caldav.icloud.com/123456/calendars/A5639426-B73B-4F90-86AB-D70F7F603E75/',
  timeRange: {
    start: '2022-01-28T16:25:33.125Z',
    end: '2022-02-28T16:25:33.125Z',
  },
  depth: '0',
  headers: {
    authorization: 'Basic x0C9uFWd9Vz8OwS0DEAtkAlj',
  },
});
```

### Arguments

- `url` **required**, collection url
- `timeRange` **required** time range in iso format
  - `start` start time in [ISO 8601 format](https://en.wikipedia.org/wiki/ISO_8601), format that's not in ISO 8601 will cause an error be thrown.
  - `end` end time in [ISO 8601 format](https://en.wikipedia.org/wiki/ISO_8601), format that's not in ISO 8601 will cause an error be thrown.
  - `start` must be earlier than `end`.
- `depth` [DAVDepth](/types/davdepth/)
- `headers` request headers
- `headersToExclude` array of keys of the headers you want to exclude
- `fetchOptions` options to pass to underlying fetch function
- `fetch` custom fetch implementation

### Return Value

[DAVResponse](/types/davresponse/)

### Behavior

send free-busy-query REPORT request to caldav server.
