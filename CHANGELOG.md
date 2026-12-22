## v2.5.3

##### bug fixes

- list address book vCards with `PROPFIND` (`Depth: 1`) instead of `addressbook-query` in `fetchVCards` when using multi-get (fixing empty results on OX App Suite / mailbox.org and including vCards without `FN`), while keeping the single-query `useMultiGet: false` path and validating multistatus listing responses; thanks to [@gasteigerjo](https://github.com/gasteigerjo) for [#288](https://github.com/natelindev/tsdav/pull/288)
- accept a lone `Depth: 0` `PROPFIND` response when its `<D:href>` does not match the Request-URI (RFC 4918 §9.1 / §10.2), fixing cPanel CalDAV discovery in `fetchHomeUrl` and `fetchCalendarUserAddresses` as well as sibling `Depth: 0` helpers (`fetchPrincipalUrl`, `supportedReportSet`, `isCollectionDirty`), while rejecting empty `<D:multistatus/>`, non-multistatus HTTP 200 responses, and unmatched multi-response payloads; thanks to [@neo773](https://github.com/neo773) for reporting [#291](https://github.com/natelindev/tsdav/issues/291) ([#292](https://github.com/natelindev/tsdav/pull/292))
- filter collection self-entries and sub-collections in `fetchCalendarObjects` (mirroring `fetchVCards`) so permissive `urlFilter` predicates do not pass collection URLs into `calendar-multiget`, and harden `smartCollectionSync` collection and empty-body multistatus checks ([#292](https://github.com/natelindev/tsdav/pull/292))

## v2.5.2

##### bug fixes

- resolve discovery and collection hrefs against the actual principal or home-set URL (supporting sharded hosts such as iCloud), while matching slashless collection self-hrefs under both RFC 3986 and directory-base resolution
- expand RFC 4918 §14.24 multi-`<href>` `<response>` blocks, unwrap CDATA `<href>`/`<status>`/`displayname`/`description`/`timezone`/`calendarColor` values cleanly, strip internal `_`-prefixed XML metadata keys from `resourcetype` and `supportedReportSet`, and omit the default `Content-Type` header on bodyless requests
- fix Digest authentication scope matching to respect path segment boundaries, preserve query-qualified `domain` restrictions, prefer the longest matching scope, answer 401 challenges immediately when the server's `domain` omits the challenged slashless URL, and share the nonce counter across concurrent 401 retries for the same nonce
- prevent `fetchCalendarObjects` and `fetchVCards` from invoking `urlFilter` twice on single-query fetches, resolve relative object filenames starting with `http` cleanly, and avoid redundant multi-get round trips when `useMultiGet: false`
- strip internal callbacks from `syncCalendars` results so outputs are `structuredClone`-safe, fetch updates in basic fallback when `syncToken` changes without a `ctag` change, request only `DAV:getetag` in `sync-collection` REPORTs while treating an unavailable `getetag` propstat as live rather than deleted, and detect incremental data changes without overwriting cached payloads with `undefined`
- fix header precedence across `DAVClient` and `createDAVClient` (`authHeaders` < client `fetchOptions.headers` < per-call `headers` < per-call `fetchOptions.headers`), omit the `Authorization` header in `getBearerAuthHeaders` when `accessToken` is missing, and resolve `globalThis.fetch` dynamically at invocation time

##### documentation and tooling

- overhaul the Astro Starlight documentation site: fix broken internal links, admonitions, duplicate headings, and missing API/type pages (`DAVClient`, `DAVMethods`, `DAVPropStat`, detailed sync results); generate canonical `.md` endpoints, `/llms.txt`, and `/llms-full.txt` from the Astro content collection; replace the theme dropdown with an icon toggle; wrap all tables in accessible keyboard-scrollable `.table-wrapper` regions; and fix mobile overflow, Converter layout, and Safari clipboard copy
- run post-build documentation link, asset, table-accessibility, and markdown route smoke tests after `pnpm build` in CI

## v2.5.1

##### bug fixes

- normalize collection self-entry URLs with `getDAVUrlKey` in `createAccount` and `fetchVCards` so percent-encoding differences (such as `@` vs `%40`) do not leak collection URLs into object requests ([#286](https://github.com/natelindev/tsdav/pull/286))
- skip empty or whitespace-only `href` responses in `fetchCalendarObjects` when `expand` is enabled with permissive `urlFilter`
- define top-level properties in `parseDAVXML` as `configurable` and `writable` so strict-mode consumers can mutate or delete parsed properties
- lazily resolve `authHeaders` on `DAVClient` for `Basic`, `Bearer`, and `Custom` authentication without requiring `login()`, and default missing `Basic` credentials to empty strings instead of `undefined:undefined`
- merge client/default `fetchOptions` (including `headers`) with per-call `fetchOptions` in `DAVClient` and `defaultParam` instead of overwriting base options
- trigger RFC 6578 `valid-sync-token` full-sync fallback for parsed 207 Multi-Status `<error><valid-sync-token/></error>` responses as well as raw XML 4xx responses
- pass string `body` values through `davRequest` unchanged when `convertIncoming` is `true` instead of spreading character indices into XML elements
- fix `mergeObjectDupKeyArray` in the docs filter converter to preserve 3+ sibling filters as a flat ordered array, and resolve `src/content/docs` cleanly in `llms-full.txt`

## v2.5.0

##### bug fixes

- treat the `filename` of `createCalendarObject` and `createVCard` as one path segment inside the collection: names such as `urn:uuid:….ics` no longer parse as URL schemes, and `?`, `#`, `\`, stray `%`, and whitespace are percent-encoded while existing percent-escapes are kept; names containing `/`, or equal to `.` or `..`, now throw instead of writing outside the collection
- resynchronize from an empty token when a server rejects an expired sync token (`DAV:valid-sync-token`) instead of failing the sync, and report local objects missing from an initial WebDAV sync as deleted
- match DAV hrefs that differ only in percent-encoding (such as `a@b.ics` and `a%40b.ics`), so object fetches no longer fail as incomplete and principal URLs with email addresses still match
- refresh OAuth access tokens a minute before they expire, and accept `expires_in` sent as a numeric string instead of refreshing on every request

##### tooling

- move development to pnpm 12, Vite 8 (via Vitest 5.0.4), and current patch releases of Biome, Rolldown, Knip, and Playwright; drop `dotenv` and the pinned build-tool overrides
- update GitHub Actions, add Node.js 26 to CI, and remove the unused npm token from the trusted-publishing release workflow
- type-check library sources without Node.js globals, so runtime-specific APIs cannot slip into shared code
- upgrade the documentation site to Astro 7 and Starlight 0.42 with pnpm 12

## v2.4.0

##### features

- implement HTTP Digest challenge/response authentication for `DAVClient` and `createDAVClient`, including discovery, object writes, stale nonces, and custom fetch transports; thanks to [@PhilflowIO](https://github.com/PhilflowIO) for reporting [#283](https://github.com/natelindev/tsdav/issues/283) and contributing [#284](https://github.com/natelindev/tsdav/pull/284)
- support MD5, MD5-sess, SHA-256, and SHA-256-sess with `qop=auth`, plus MD5/SHA-256 without `qop`, while preserving precomputed `digestString` headers
- negotiate Digest for Basic clients when a same-origin server offers only Digest and the runtime supports the required crypto APIs

##### bug fixes

- retain session keys and client nonces for session algorithms, isolate realms, and honor Digest protection-space URL prefixes
- sign the final URI for recoverable browser GET/HEAD redirects and stop other opaque browser redirects without replaying writes; use canonical DAV URLs for PROPFIND, REPORT, PUT, and DELETE in browsers
- keep browser-managed HTTP authentication from intercepting Digest challenges by default, while preserving explicit cookie credential options
- preserve explicit authorization headers and header exclusions, reset cached sessions after credential changes, and keep Basic's original 401 behavior when WebCrypto is unavailable
- report invalid discovery credentials even when later root candidates return unrelated HTML responses

##### verification and documentation

- document runtime requirements, Node.js 18 WebCrypto setup, Baikal configuration, browser/CORS behavior, supported algorithms, and current limitations
- add regression coverage, local HTTP checks for Node.js/Bun/Deno, and Chromium checks in CI and release verification, including session algorithms, nonce counts, redirects, wrong passwords, and authorization scope
- migrate documentation to Astro and Starlight while preserving the library's maintained API examples

## v2.3.5

##### bug fixes

- resolve relative discovery redirects against the request URL; thanks to [@bensynapse](https://github.com/bensynapse) for [#281](https://github.com/natelindev/tsdav/pull/281)
- preserve redirect origins and explicit ports, and remove request bodies from discovery's GET fallback
- preserve opaque DAV XML values as strings, mixed text/CDATA ordering, namespaces, and property status details while retaining `xml-js`
- preserve complete successful raw responses, including large free/busy payloads
- reject failed or incomplete discovery, object retrieval, and sync responses before calculating deletions or advancing sync state
- include tasks, journals, and extensionless resources in collection synchronization, preserve REPORT sync tokens, and retain unchanged local objects
- refresh expired OAuth credentials before requests through both client APIs, deduplicate concurrent refreshes, and stop DAV requests when refresh fails
- apply header exclusions after merging all request headers and respect CardDAV object URL filters when multi-get is disabled
- require a time range when expanding calendar recurrences, correct client sync return types, and bind multi-get callbacks to the client
- restrict package cleanup to the `dist` directory

##### improvements

- export `makeCollection` and the `DAVPropStat` type, and replace repeated sync URL scans with indexed comparisons
- correct browser, synchronization, iCalendar import, authentication, and response documentation; preserve recurrence exceptions, timezones, all-day events, and escaping in the feed-import example
- replace executable input in the docs XML converter with JSON parsing and share the library's XML normalizer
- derive the documentation version from the package and verify executable examples, public consumer types, dependency usage, and fresh package artifacts in CI and release checks

##### security

- remove unused direct dependencies and constrain vulnerable documentation transitive dependencies to fixed versions; root and documentation dependency audits report no known vulnerabilities at release verification

## v2.3.4

##### bug fixes

- preserve custom XML attributes and namespaces on request root elements, and declare DAV namespaces when creating collections
- resolve child resource URLs correctly for collections without trailing slashes, including URLs with query strings or fragments
- accept CDATA and multiple href values during account discovery, and skip empty object hrefs before URL resolution
- filter calendar-query results to the requested object URLs when multi-get is disabled
- preserve bodyless requests when XML attributes are supplied and guard type helpers against null or undefined inputs
- restore reproducible root and documentation installs by moving pnpm overrides into workspace configuration and synchronizing lockfiles

##### improvements

- expose freeBusyQuery on both client APIs and export additional account, request, constant, and sync type helpers
- correct the calendar object retrieval documentation and add regression coverage for public exports, XML attributes, and URL handling

## v2.3.3

##### bug fixes

- treat older Stalwart servers' empty calendar-query responses containing a collection-level 404 as no results, fixing [#278](https://github.com/natelindev/tsdav/issues/278); thanks to @josephsellers for [#279](https://github.com/natelindev/tsdav/pull/279)
- restrict the workaround to calendar queries whose response href matches the queried collection, preserving missing-object errors, other REPORT failures, HTTP failures, and explicit DAV errors
- add regression coverage for collection URL matching, CalDAV/CardDAV multi-get failures, and functional and class-based calendar object retrieval

## v2.3.2

##### bug fixes

- reject failed WebDAV sync REPORTs and failed multi-get responses instead of returning a successful sync or advancing the sync token; object-level 404 responses still represent deletions
- preserve new sync tokens from empty multistatus responses while retaining unchanged local objects
- parse DAV response and property status codes when the server omits the reason phrase
- correct the CI Node.js version matrix and verify the packaged library on Node.js 18 and 20 separately from the development toolchain

##### improvements

- update the package and documentation toolchains, including TypeScript 7, Vitest 5, Rolldown, Docusaurus, and React
- update compiler configuration and contributor documentation for Node.js 22.12+ development; published runtime support remains Node.js >=18
- add regression coverage for sync failures, empty sync responses, status parsing, and documentation image parsing, with docs tests and builds included in CI

##### security

- replace the documentation dependency `image-size` with the API-compatible `image-size-next@2.1.1`, fixing CVE-2025-71329 and CVE-2025-71330
- constrain vulnerable transitive build and documentation dependencies to fixed versions; root and documentation dependency audits report no known vulnerabilities at release verification

## v2.3.1

##### bug fixes

- fixed case-insensitive header merging across object, tuple, and `Headers` inputs so per-call overrides no longer discard client authentication or required request headers
- fixed OAuth token requests ignoring client-level `fetchOptions`, and prevented generic fetch options from replacing required DAV methods and request bodies
- fixed DAV XML handling for bodyless requests, mixed-case XML content types, missing response status lines, and failed `propstat` entries
- fixed undefined ETags becoming the literal string `"undefined"` and prevented unsafe integers from being coerced while parsing DAV XML values
- fixed DAV resource comparisons for relative URLs, trailing slashes, query strings, and similarly prefixed resource names
- fixed calendar and collection sync losing unchanged local objects, using stale or missing sync state, and silently continuing without required fetch callbacks
- fixed CalDAV/CardDAV multi-get requests dropping resource query strings
- fixed invalid or reversed time ranges and empty free-busy responses returning misleading results
- fixed native ESM package exports and expanded the default test scripts to include utility tests
- fixed the Node.js 18 CI job to validate the packed runtime instead of invoking Node.js 20-only build and test tooling
- fixed CI and release jobs declaring conflicting pnpm versions after the repository began pinning an exact `packageManager`

##### improvements

- upgraded compatible test, build, type, React, and Docusaurus dependencies to their latest safe releases
- isolated the documentation package as its own pnpm workspace so installs, audits, and lockfile checks consistently target the docs dependency graph
- enabled CI for direct `main` pushes so release commits are verified before publication
- added regression tests for request handling, authentication, URL normalization, XML parsing, collection sync, calendar sync, and package entry points

##### security

- refreshed and constrained vulnerable documentation transitive dependencies; root and documentation production audits now report no known vulnerabilities

## v2.3.0

##### improvements

- replaced the Rollup package build with Rolldown while preserving the existing public output filenames and package export map
- kept the published library runtime support at Node.js >=18; building release artifacts from source now requires a Rolldown-supported Node.js version
- reduced generated browser bundle size by relying on Rolldown's browser build instead of broad Node polyfill injection
- removed the `base-64` dependency and kept Basic auth encoding portable across Node.js, browsers, Bun, Deno, and Workers
- switched linting to Biome and tightened test/lint coverage for the source tree
- updated runtime usage docs and routed the docs homepage directly to the maintained introduction page

##### bug fixes

- fixed the Apple/iCloud integration assertion for invalid CalDAV `timeRange` validation so the expected rejection is tested correctly

## v2.2.2

##### improvements

- added `syncCalendarsDetailed` and `smartCollectionSyncDetailed` as explicit detailed-result APIs
- deprecated `detailedResult` in favor of the new detailed sync functions while preserving backward-compatible overloads

## v2.2.1

##### bug fixes

- fixed `fetchCalendars` rejecting calendar collections when servers omit or return an empty `supported-calendar-component-set` (Purelymail compatibility)

## v2.2.0

##### features

- first-class support for [Bun](https://bun.sh) and [Deno](https://deno.com) in addition to Node.js (>= 18), modern browsers, and Cloudflare Workers
- added package `exports` map with `browser`, `deno`, `bun`, `worker`, `import`, `require`, and `default` conditions so each runtime picks the correct bundle automatically
- added dedicated Bun and Deno smoke-test jobs to CI to guard both runtimes against regressions
- added Bun and Deno usage guides to the docs

##### breaking changes

- dropped the `cross-fetch` runtime dependency. tsdav now uses the standards-compliant `fetch` exposed by every supported runtime (Node.js >= 18, browsers, Bun, Deno, Cloudflare Workers, Electron). Hosts without a global `fetch` must install a polyfill on `globalThis` before importing tsdav, or pass a custom `fetch` to `createDAVClient` / `DAVClient` / individual request helpers. Node < 18 is no longer supported (already documented in `engines.node`, now enforced at the code level).
- added `exports` field to `package.json`. Deep subpath imports like `import 'tsdav/dist/tsdav.esm.js'` are no longer allowed; use the package root (`import ... from 'tsdav'`) instead.

##### bug fixes

- fixed `syncCalendars` dropping genuinely unchanged calendars from the non-`detailedResult` return; `unchanged` is now selected by matching sync-token/ctag instead of the inverted comparison
- fixed `fetchCalendarUserAddresses` returning `[]` when the server responded with a single `<href>` element instead of an array
- fixed `fetchCalendars` / `fetchAddressBooks` crashing on servers that omit `resourcetype` or return a single `<comp>` element (`Object.keys(undefined)` / bad dereference)
- fixed `fetchHomeUrl` throwing an opaque `TypeError` when the server returned an empty `<calendar-home-set/>` or `<addressbook-home-set/>`; emits a descriptive error instead
- fixed service discovery silently downgrading explicit `https://` redirects to `http://` when the origin was http; schemeless/relative redirects still inherit the endpoint's protocol
- fixed service discovery's `redirect: 'manual'`, `method`, `headers`, and `body` being silently overridable by user-supplied `fetchOptions`
- fixed `davRequest` crashing on non-multistatus XML responses (e.g. CalDAV `<error>` reports) with `Cannot read properties of undefined (reading 'response')`
- fixed `davRequest` merging `Content-Type` case-insensitively so a user-supplied `content-type` no longer coexists with the library's `Content-Type`
- fixed `davRequest`'s per-response `ok` flag: now derived from the parsed HTTP status (RFC 4918 propstat), not from presence of an `<error/>` element (which matched empty error stubs)
- fixed `davRequest` capping the `raw` field on non-XML responses so oversized HTML error pages don't bloat thrown error messages or logs
- fixed `excludeHeaders` comparing header names case-sensitively; HTTP headers are case-insensitive so `Authorization` and `authorization` are now treated as the same entry
- fixed `nativeType` coercing empty strings, whitespace, and leading-zero tokens (e.g. `"0123"`) to numbers, which corrupted sync-tokens, etags, and ctags parsed from XML
- fixed `camelCase` leaking stray separators on consecutive `-`/`_` runs (`foo--bar` now produces `fooBar`)
- fixed `urlEquals` using a brittle bidirectional-`includes` with a length guard; now a strict trim + single-trailing-slash normalization
- fixed `smartCollectionSync` (`basic` mode) wasting a `fetchObjects` call when the collection wasn't dirty; now short-circuits on `isDirty === false`
- fixed `syncCalendars`'s `detailedResult: true` returning the bare `updated` calendar list without the fetched objects; both result shapes now return calendars with objects populated via `smartCollectionSync`
- fixed `createDAVClient` (factory) silently ignoring `fetchOptions`; parameter added and threaded to every sub-helper
- fixed `DAVClient#davRequest` dropping the per-call `fetchOptions` in favor of `this.fetchOptions`
- fixed OAuth flows never persisting refreshed `accessToken` / rotated `refreshToken` / new `expiration` back onto the credentials object, causing repeat refreshes and stale rotating refresh tokens (Google)
- fixed OAuth headers returning `Bearer undefined` when the in-memory `accessToken` was still valid; the existing token is now reused
- fixed `authMethod: 'Custom'` silently authenticating with no headers when `authFunction` was omitted; now throws a clear error

##### security

- stopped logging the base64 basic-auth token and the OAuth access token under `DEBUG=tsdav:*`; debug output now references the username / emits status codes only

##### improvements

- removed several `as any` casts from `DAVClient` / `createDAVClient` so `fetch` and `fetchOptions` are properly typed (`typeof globalThis.fetch` / `RequestInit`)
- `DAVClient#login` now accepts `{ loadCollections, loadObjects }` to pre-populate the default account in one call
- `createAccount` (factory and class) now validates `accountType` at runtime and throws a clear error when both the passed account and `defaultAccountType` are missing it
- `fetchVCards` default `urlFilter` now returns `boolean` instead of the url string
- added `fetch?` to `DAVCollection.objectMultiGet` type so custom transports can be threaded through `smartCollectionSync`
- added docusaurus-plugin-llms for LLM-friendly documentation
- updated docs for LLM discoverability
- fixed Vercel deployment configuration
- fixed markdown integration for docs deployment

## v2.1.8

##### improvements

- fixed [#272](https://github.com/natelindev/tsdav/issues/272) malformed expand request in fetchCalendarObjects
- optimized fetchCalendarObjects to reduce redundant requests when expand is true
- added Bearer auth support for token-based providers (e.g., Nextcloud OIDC)
- added fetch overrides across account, request, and collection helpers for custom transports
- prefer native fetch in Cloudflare Workers to avoid cross-fetch incompatibilities
- collectionQuery now rejects on non-OK responses instead of returning empty arrays
- fetchVCards filters out collection URLs to avoid empty/invalid entries (Radicale-compatible)
- docs updates for iCal feed import, providers, and custom transport guidance

## v2.1.7

##### improvements

- docs: add browser usage example and clarify class-based login
- docs: add Nextcloud connection guidance and Apple password reference

## v2.1.6

##### improvements

- added AGENTS.md
- updated dependencies
- fixed docs build issues

## v2.1.5

##### improvements

- fixed [#251](https://github.com/natelindev/tsdav/issues/251) thanks to @titanism
- logging improvements

## v2.1.4

**features**

- now exports addressBookMultiGet thanks to @lepirlouit

##### improvements

- fixed [#244](https://github.com/natelindev/tsdav/issues/244) cannot read properties of undefined (reading 'comp')
- fixed [#238](https://github.com/natelindev/tsdav/issues/238) which blocked icloud principal calendar fetching.

## v2.1.3

**features**

- new function `fetchCalendarUserAddresses` thanks to @pierreliefauche
- new type `calendarColor` on `DAVCalendar`

##### improvements

- fetch updates, now use polyfill mode
- updated dependencies
- doc update by community

## v2.1.2

**features**
new option `fetchOptions` on all possible functions, allow customizing fetch options

##### improvements

- updated docs
- updated dependencies

## v2.1.1

##### improvements

- fixed [#201](https://github.com/natelindev/tsdav/issues/201) where `client.smartCollectionSync` have incorrect type
- fixed [#200](https://github.com/natelindev/tsdav/issues/200) where `syncCalendars` incorrectly mark calendars as updated due to type mismatch
- updated docs
- updated dependencies
- use pnpm instead of yarn for package manager

## v2.1.0

**potential breaking changes**

- typescript target changed to `es2018` due to named capturing groups errors

## v2.0.10

**improvements**

- fixed [#191](https://github.com/natelindev/tsdav/issues/191) where `authFunction` is not properly assigned in constructor.
- updated deps.

## v2.0.9

**improvements**

- fixed [#181](https://github.com/natelindev/tsdav/issues/181) where a null check is missing.
- fixed doc example, thanks to [#175](https://github.com/natelindev/tsdav/issues/175)
- added docs related to smart calendar syncing [#138](https://github.com/natelindev/tsdav/issues/138)

## v2.0.8

**improvements**
`etag` of `DAVObject` is now optional fixing [#158](https://github.com/natelindev/tsdav/issues/158)

## v2.0.7

**features**
new option `headersToExclude` on all possible functions, allow precise control on request headers, fixing [#166](https://github.com/natelindev/tsdav/issues/166)

**improvements**
updated dependencies

## v2.0.6

**improvements**

updated dependencies, fixing [#159](https://github.com/natelindev/tsdav/issues/159)

## v2.0.5

**features**

DAVClient supports `digest` auth and `custom` auth, please go to `authHelpers` page in docs for more details.

fetchCalendars now supports `projectedProps`, previously customProps passed in will not get projected to fetched result properly.
with this object map you can map your custom prop to fetched result thanks to @m0dch3n

**improvements**

calendarMultiGet will not send `<filter/>` element if custom filters are null or undefined thanks to @jelmer

docs improvement thanks to @MathisFrenais

typescript type improvement thanks to @zomars

## v2.0.4

**features**

- new option `useMultiGet` for `fetchCalendarObjects` and `fetchVCards` which controls the underlying fetching function to
  better support fetching from providers which does not support `multiGet` functions

**improvements**

- improved documentation
- improved typescript types
- updated deps
- added `.mjs`,`.cjs`,`.min.mjs` and `.min.cjs` versions

## v2.0.3

**improvements**

- added support for davical
- fixed a bug related to expand #116
- updated deps

## v2.0.2

**improvements**

- fixed dependency issues #103
- updated deps

## v2.0.1

**improvements**

- Add missing attribute to makeCalendar method #93, Thanks to @nibdo
- updated dependencies

## v2.0.0

**features**

- `etag` param on `updateObject` is now optional, since some caldav servers will throw error if we use `If-Match` headers.

**improvements**

- fixed collection query not handling empty result properly.
- `createObject` requests now send `If-None-Match`: `*` to avoid accidental overwrite.
- `depth` header and others are now able be to overwritten by user specified headers.
- tested with zoho

## v2.0.0-rc.3

- fixed `urlFilter` not really filtering the urls, only filtering on pathname of urls.
- fixed a bug where fetching on empty calendars/addressBooks returning calendar/addressBook itself as result.

## v2.0.0-rc.2

**improvements**

- fixed wrong namespace issue
- fixed a bug where supportedReportSet was using incorrect depth, which resulted more data fetched than needed.
- added tests for supportedReportSet

**docs**

- added doc for freeBusyQuery

## v2.0.0-rc.1

**improvements**

- fixed wrong namespace issue

## v2.0.0-rc.0

**breaking**

- removed `DAVFilter` and `DAVProp`, now all function uses `ElementCompact` as prop and filter directly generated from `xml-js` instead.
- removed related `formatProp`, `formatFilter` and `mergeObjectDupKeyArray` function since they are not needed (These functions were marked as internal so they really shouldn't be causing breaking change).
- removed `DAVNamespaceShorthandMap` and added `DAVNamespaceShort` as a replacement.
- renamed parameter `vCardUrlFilter` of function `fetchVCards` to `urlFilter` for consistent naming.
- collectionQuery now accepts `DAVNamespaceShort` instead of `DAVNamespace`.

**features**

- added `freeBusyQuery` for CALDAV, note this feature is not working with many caldav providers.
- added `expand` for `fetchCalendarObjects` so it can now.
- added `prop` and `filter` overriding feature to functions where overriding is possible.

**improvements**

- now fetchCalendar fetch `calendarColor` by default.

**docs**

- added a helper to convert `xml` between tsdav compatible `js` objects.
- added migration helper to help convert old `DAVProp` and `DAVFilter` into new `ElementCompact`.
- fixed theming issues to create a more consistent light theme.
- added sitemap for docs for better seo.
- archived version 1.x docs.

## v1.1.6

**improvements**

- Added `vCardUrlFilter` to `fetchVCards` to allow vCard Urls to be filtered before fetching
- tested with baikal

## v1.1.5

**improvements**

- fixed import error when using with node
- tested with nextcloud

## v1.1.4

**features**

Added fastmail cloud providers support.

**improvements**

- Fixed a bug which prevents calendar objects from being fetched.
- Fixed a bug which prevents display name of calendars from being fetched.

## v1.1.3

**improvements**

- Fixed esm and browser support problems #19
- Added rollup as bundler to allow CDN support #32
- dist builds are now committed and now comes with four versions:
  - `tsdav.cjs.js` commonjs version which can be used with node 10 or later.
  - `tsdav.esm.js` esm version which can be used in pure esm packages with node 12 or later.
  - `tsdav.js` version which can be used in both browser and node, contains polyfills and with dependencies bundled in, which makes the file size larger.
  - `tsdav.min.js` minified version of `tsdav.js`.

## v1.1.2

**improvements**

- Fixed a bug which prevents from addressBookMultiGet working #18
- Fixed supportedReportSet undefined error
- ctag obtained from isCollectionDirty should now correctly be string instead of number
- updated all dependencies
- tests are now restructured to integration and unit tests, allowing much better extensibility.
- test requests are now mocked, allowing testing the whole stack without external dependencies
- fixed multiple errors in documentation

## v1.1.1

**improvements**

- Fixed spread params for new way of creating dav client, thanks to @molaux
- Ensure service discovery redirect maintains the proper port, thanks to @n8io
- Fixed a time range issue with new time range format

## v1.1.0

**breaking changes**

- `DAVClient` is no longer a type returned by `createDAVClient`, instead it's a class that can be instantiated.
- `timeRange` in `fetchCalendarObjects` is now validated against `ISO_8601` standard and invalid format will throw an error.
- typescript target changed to `es2015`, if you are on `node >= 10` and `browsers that are not IE and have been updated since 2015`, you should be fine. support for `es5` output is not possible with added `esm` support.

**features**

- added a new way to create `DAVClient` by `new DAVClient(...params)`.
- added support for `esm`.

##### improvements

- typescript checks are now with `strict` enabled, which means better types and less bugs.
- added more exports, now all internal functions are exported.
- multiple documentation improvements.

## v1.0.6

Fixed a bug where timeRange filter sometimes might be in the wrong format.

## v1.0.3

Fixed a bug where calendar objects with `http` in its id would cause operations on it to fail.
