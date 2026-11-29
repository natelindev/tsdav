---
title: 'addressBookMultiGet'
description: "Fetch multiple contact vCards in a single RFC 6352 addressbook-multiget REPORT."
---

## `addressBookMultiGet`

addressBookMultiGet is used to retrieve specific
address object resources from within a collection.

If the Request-URI is an address object resource. This report is similar to the [addressBookQuery](/carddav/addressbookquery/) except that it takes a list of vcard urls, instead of a filter, to determine which vcards to return.

```ts
// fetch 2 specific vcards from one addressBook
const vcards = await addressBookMultiGet({
  url: 'https://contacts.icloud.com/1234567/carddavhome/card/',
  props: {
    [`${DAVNamespaceShort.DAV}:getetag`]: {},
    [`${DAVNamespaceShort.CARDDAV}:address-data`]: {},
  },
  objectUrls: [
    'https://contacts.icloud.com/1234567/carddavhome/card/1.vcf',
    'https://contacts.icloud.com/1234567/carddavhome/card/2.vcf',
  ],
  depth: '1',
  headers: {
    authorization: 'Basic x0C9ueWd9Vz8OwS0DEAtkAlj',
  },
});
```

### Arguments

- `url` **required**, url of CardDAV collection
- `objectUrls` **required**, urls of vcards to get
- `props` **required**, [CARDDAV prop element](https://datatracker.ietf.org/doc/html/rfc6352#section-10.4.2) in [ElementCompact](/types/elementcompact/) form
- `depth` **required**, [DAVDepth](/types/davdepth/) of the request
- `headers` request headers
- `headersToExclude` array of keys of the headers you want to exclude
- `fetchOptions` options to pass to underlying fetch function
- `fetch` custom fetch implementation

### Return Value

array of [DAVResponse](/types/davresponse/)

### Behavior

send `carddav:addressbook-multiget` REPORT request and parse the response xml into an array of [DAVResponse](/types/davresponse/).
