---
title: 'fetchCalendarUserAddresses'
description: "Fetch CalDAV user calendar addresses (mailto URIs) from the user principal."
---

## `fetchCalendarUserAddresses`

Fetch all calendar user addresses of the passed in CALDAV account

```ts
const addresses = await fetchCalendarUserAddresses({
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

- `account` **required**, account with `principalUrl`
- `headers` request headers
- `headersToExclude` array of keys of the headers you want to exclude
- `fetchOptions` options to pass to underlying fetch function
- `fetch` custom fetch implementation

### Return Value

Array of user addresses

Example of calendar user address:

- `mailto:john.doe@example.com`
- `/12345679/principal`
- `/aMjIxa0AwMRbhws5kZV25Wnb3-ZH0vD9R89O32XQwIxJV2zMDAwMTcwMjIxMD28Aa/principal/`
- `urn:uuid:12345679`

### Behavior

Sends a `Depth: 0` `PROPFIND` request for `calendar-user-address-set` to `account.principalUrl` and extracts the user addresses from the multistatus XML response. Like [fetchHomeUrl](/webdav/account/fetchhomeurl/), it prefers an `href` matching `account.principalUrl` and accepts a lone `Depth: 0` multistatus response when the server returns a canonicalized or mislabeled `href`.
