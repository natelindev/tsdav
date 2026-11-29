---
title: 'deleteVCard'
description: "Delete a contact vCard from a CardDAV address book collection."
---

## `deleteVCard`

delete one vcard on the target addressBook

```ts
const result = await deleteVCard({
  vCard: {
    url: 'https://contacts.icloud.com/123456/carddavhome/card/test.vcf',
    etag: '"63758758580"',
  },
  headers: {
    authorization: 'Basic x0C9uFWd9Vz8OwS0DEAtkAlj',
  },
});
```

### Arguments

- `vCard` **required**, [DAVVCard](/types/davvcard/) to delete
- `headers` request headers
- `headersToExclude` array of keys of the headers you want to exclude
- `fetchOptions` options to pass to underlying fetch function
- `fetch` custom fetch implementation

### Return Value

[fetch api response](https://developer.mozilla.org/en-US/docs/Web/API/Response)

### Behavior

use DELETE request to delete a new vcard
