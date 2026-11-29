---
title: 'propfind'
description: "Query WebDAV resource properties and collections using HTTP PROPFIND."
---

## `propfind`

The [PROPFIND](https://datatracker.ietf.org/doc/html/rfc4918#section-9.1) method retrieves properties defined on the resource identified by the Request-URI

```ts
const [result] = await propfind({
  url: 'https://caldav.icloud.com/',
  props: {
    [`${DAVNamespaceShort.DAV}:current-user-principal`]: {},
  },
  headers: {
    authorization: 'Basic x0C9uFWd9Vz8OwS0DEAtkAlj',
  },
});
```

### Arguments

- `url` **required**, request url
- `props` **required**, [ElementCompact](/types/elementcompact/) props to find
- `depth` [DAVDepth](/types/davdepth/)
- `headers` request headers
- `headersToExclude` array of keys of the headers you want to exclude
- `fetchOptions` options to pass to underlying fetch function
- `fetch` custom fetch implementation

### Return Value

array of [DAVResponse](/types/davresponse/)

### Behavior

send a prop find request, parse the response xml to an array of [DAVResponse](/types/davresponse/).
