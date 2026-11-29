---
title: 'RequestHelpers'
description: "XML payload builders, prop filters, and header helpers for WebDAV requests."
---

:::caution
All functions below are intended to only be used internally
and may subject to change without notice.
:::

### urlEquals

Check if two urls are mostly equal

Will first trim out white spaces, and can omit the last `/`

For example, `https://www.example.com/` and ` https://www.example.com` are considered equal

### urlContains

Basically `urlEquals`, but without length constraint.

For example, `https://www.example.com/` and ` www.example.com` are considered contains.

### urlMatches

Compare two DAV hrefs as resource identifiers after resolving relative hrefs against `baseUrl` and normalizing percent-encoding differences (for example `/principals/a@b.com/` and `/principals/a%40b.com/`).

### ensureTrailingSlash

Ensure a directory or collection URL ends with a trailing `/` before any query string (`?`) or fragment (`#`), so relative `new URL(href, base)` resolution targets children inside the collection.

### getDAVAttribute

Convert `DAVNamespace` to intended format to be consumed by `xml-js` to be used as `xml` attributes.

### cleanupFalsy

Clean up `falsy` values within an object, this is useful when sending headers,
where an `undefined` object property would otherwise be stringified.

### excludeHeaders

Case-insensitively remove headers whose names appear in `headersToExclude`.

### mergeHeaders

Merge any combination of `HeadersInit` sources (`Record<string, string>`, `Headers`, or `[string, string][]`) with case-insensitive last-write-wins semantics.
