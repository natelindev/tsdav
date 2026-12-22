---
title: 'DAVMethods'
description: 'TypeScript union type of supported WebDAV and CalDAV HTTP extension methods.'
---

```ts
export type DAVMethods =
  | 'COPY'
  | 'LOCK'
  | 'MKCOL'
  | 'MOVE'
  | 'PROPFIND'
  | 'PROPPATCH'
  | 'UNLOCK'
  | 'REPORT'
  | 'SEARCH'
  | 'MKCALENDAR';
```

Used by [DAVRequest](/types/davrequest/) alongside standard HTTP methods (`GET`, `HEAD`, `POST`, `PUT`, `DELETE`, `CONNECT`, `OPTIONS`, `TRACE`, `PATCH`).
