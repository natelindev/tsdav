---
title: 'DAVCollection'
description: "TypeScript type definition for DAVCollection representing a generic WebDAV collection."
---

```ts
export type DAVCollection = {
  objects?: DAVObject[];
  ctag?: string;
  description?: string;
  displayName?: string | Record<string, unknown>;
  reports?: any;
  resourcetype?: any;
  syncToken?: string;
  url: string;
  fetchOptions?: RequestInit;
  fetchObjects?: (params?: {
    collection: DAVCalendar | DAVAddressBook;
    headers?: Record<string, string>;
    headersToExclude?: string[];
    fetchOptions?: RequestInit;
    fetch?: typeof globalThis.fetch;
  }) => Promise<DAVObject[]>;
  objectMultiGet?: (params: {
    url: string;
    props: ElementCompact;
    objectUrls: string[];
    filters?: ElementCompact;
    timezone?: string;
    depth: DAVDepth;
    fetchOptions?: RequestInit;
    headersToExclude?: string[];
    headers?: Record<string, string>;
    fetch?: typeof globalThis.fetch;
  }) => Promise<DAVResponse[]>;
};
```

- `objects` — [DAVObject](/types/davobject/) items stored in the collection
- `ctag` — [Collection Entity Tag](https://github.com/apple/ccs-calendarserver/blob/master/doc/Extensions/caldav-ctag.txt)
- `description` — description of the collection
- `displayName` — [display name of the collection](https://datatracker.ietf.org/doc/html/rfc2518#section-13.2)
- `reports` — list of [reports supported by the resource](https://datatracker.ietf.org/doc/html/rfc3253#section-3.1.5) in camelCase, usually a string array
- `resourcetype` — [type of the resource](https://datatracker.ietf.org/doc/html/rfc2518#section-13.9), usually a string array
- `syncToken` — [value of the synchronization token](https://datatracker.ietf.org/doc/html/rfc6578#section-4)
- `url` — URL of the collection resource
- `fetchOptions` — optional per-collection Fetch API options
- `fetchObjects` — callback used by [smartCollectionSync](/webdav/collection/smartcollectionsync/) in `basic` sync mode
- `objectMultiGet` — callback used by [smartCollectionSync](/webdav/collection/smartcollectionsync/) in `webdav` sync mode
