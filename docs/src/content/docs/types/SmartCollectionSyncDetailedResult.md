---
title: 'SmartCollectionSyncDetailedResult'
description: 'Return type of smartCollectionSyncDetailed and smartCollectionSync with detailedResult: true.'
---

```ts
export type SmartCollectionSyncDetailedResult<T extends DAVCollection> = Omit<T, 'objects'> & {
  objects: {
    created: DAVObject[];
    updated: DAVObject[];
    deleted: DAVObject[];
  };
};
```

Returned by [smartCollectionSync](/webdav/collection/smartcollectionsync/) (`smartCollectionSyncDetailed`):

- Preserves the supplied [DAVCollection](/types/davcollection/) metadata along with the updated `syncToken` or `ctag`.
- Replaces `objects` with categorized arrays of `created`, `updated`, and `deleted` [DAVObject](/types/davobject/) entries.
