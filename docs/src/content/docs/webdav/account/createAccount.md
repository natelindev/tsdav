---
title: 'createAccount'
description: "Initialize and discover a WebDAV, CalDAV, or CardDAV account structure."
---

## `createAccount`

construct webdav account information need to requests

```ts
const account = await createAccount({
  account: {
    serverUrl: 'https://caldav.icloud.com/',
    accountType: 'caldav',
  },
  headers: {
    authorization: 'Basic x0C9uFWd9Vz8OwS0DEAtkAlj',
  },
});
```

### Arguments

- `account` **required**, account with `serverUrl` and `accountType`
- `headers` request headers
- `headersToExclude` array of keys of the headers you want to exclude
- `fetchOptions` options to pass to underlying fetch function
- `fetch` custom fetch implementation
- `loadCollections` defaults to `false`, whether to load all collections of the account
- `loadObjects` defaults to `false`, whether to load all objects of discovered collections (automatically implies `loadCollections`)

### Return Value

created [DAVAccount](/types/davaccount/)

### Behavior

perform [serviceDiscovery](/webdav/account/servicediscovery/),[fetchHomeUrl](/webdav/account/fetchhomeurl/), [fetchPrincipalUrl](/webdav/account/fetchprincipalurl/) for account information gathering.
make fetch collections & fetch objects requests depend on options.
