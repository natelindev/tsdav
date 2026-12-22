---
title: 'fetchHomeUrl'
description: "Fetch calendar-home-set or addressbook-home-set URLs for a principal."
---

## `fetchHomeUrl`

fetch resource home set url

```ts
const url = await fetchHomeUrl({
  account: {
    principalUrl,
    serverUrl: 'https://caldav.icloud.com/',
    rootUrl: 'https://caldav.icloud.com/',
    accountType: 'caldav',
  },
  headers: {
    authorization: 'Basic x0C9uFWd9Vz8OwS0DEAtkAlj',
  },
});
```

### Arguments

- `account` **required**, account with `principalUrl` and `accountType`
- `headers` request headers
- `headersToExclude` array of keys of the headers you want to exclude
- `fetchOptions` options to pass to underlying fetch function
- `fetch` custom fetch implementation

### Return Value

resource home set url

### Behavior

Sends a `Depth: 0` `PROPFIND` request for `calendar-home-set` or `addressbook-home-set` (based on `accountType`) to `account.principalUrl` and extracts the resource home-set URL from the multistatus XML response. It prefers a response whose `href` matches `account.principalUrl`, and per RFC 4918 accepts a lone `Depth: 0` multistatus response even if the server labels its `href` differently (for example cPanel CalDAV returning `/`).
