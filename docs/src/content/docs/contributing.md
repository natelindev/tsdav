---
title: 'Contributing'
description: "Contribution guide, local setup, build commands, and testing workflow for the tsdav library and documentation."
---

Use Node.js 22.12+ for development and tests (Vitest 5 requires it). The published library
continues to support Node.js 18+.

First clone the repository and install dependencies with `pnpm install`.
The repository pins `pnpm@12.11.2` for local, CI, and Vercel builds.
Vercel installs the docs package with `pnpm install --frozen-lockfile`.

### Build

Building release artifacts uses Rolldown and requires Node.js 20.19+ or
22.12+.

```bash
pnpm build
```

### Test

Run `pnpm test:unit` for the unit suite; it does not require provider credentials.
Also run `pnpm typecheck`, `pnpm lint`, `pnpm test:consumer`, and `pnpm test:examples`.

For live provider integration tests, configure a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

and fill in the missing values.

If you did not add any new API, set `MOCK_FETCH="true"`.
If you added a new API and need to test against cloud providers, set
`MOCK_FETCH="false"` and `RECORD_NETWORK_REQUESTS="true"` to update recorded network fixtures.

### Documentation site (Astro Starlight)

The documentation site lives under `docs/` and is built with Astro Starlight:

```bash
pnpm --dir docs dev       # Local dev server
pnpm --dir docs typecheck # Astro + TypeScript checks
pnpm --dir docs build     # Production build to docs/dist/
pnpm --dir docs test      # Post-build link, HTML, LLM route, and converter checks
```

### WebDAV quick guide

WebDAV uses XML for all metadata communication. The basic element is an `object`, multiple `object`s form a `collection`, a WebDAV server has `account`s, each `account` has a `principal` resource (the user's main resource), and under that principal we discover the `home set` where calendars or address books live.

`syncToken` and `ctag` act like change tokens for a collection: whenever its contents change, the token changes.

For CalDAV, calendar data uses the [RFC 5545](https://datatracker.ietf.org/doc/html/rfc5545) iCalendar format. You can parse and serialize iCalendar data with libraries such as `ical.js` or [pretty-jcal](https://github.com/natelindev/pretty-jcal).

Here is a cheat sheet comparing WebDAV operations with REST:

<div class="table-wrapper" tabindex="0" role="region" aria-label="WebDAV and REST comparison">
<table>
  <thead>
    <tr>
      <th>Operation</th>
      <th>WebDAV</th>
      <th>REST</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Create collection</td>
      <td>
        <ul>
          <li>Predefined ID: <code>MKCOL /entities/$predefined_id</code></li>
          <li>No predefined ID: not possible</li>
          <li>Can set properties right away with Extended MKCOL (RFC 5689)</li>
          <li>Status: <code>201 Created</code></li>
        </ul>
      </td>
      <td rowspan="2">
        <ul>
          <li><code>POST /entities</code> with JSON body; response contains new ID</li>
          <li>Status: <code>200</code>/<code>201</code> with new ID and optionally the full object</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td>Create entity</td>
      <td>
        <ul>
          <li>Predefined ID: <code>PUT /entities/$predefined_id</code> with body</li>
          <li>No predefined ID: <code>POST /entities</code>, receive ID via <code>Location</code></li>
          <li>Cannot set WebDAV properties at creation; requires subsequent <code>PROPPATCH</code></li>
          <li>Status: <code>201 Created</code></li>
        </ul>
      </td>
    </tr>
    <tr>
      <td>Update entity body</td>
      <td>
        <ul>
          <li><code>PUT /entities/$predefined_id</code> with new body (no properties)</li>
          <li>Status: <code>204 No Content</code></li>
        </ul>
      </td>
      <td rowspan="2">
        <ul>
          <li>Full: <code>PUT /entities/$id</code> with full JSON body</li>
          <li>Partial: <code>PATCH /entities/$id</code> with partial JSON body</li>
          <li>Status: <code>200 OK</code></li>
        </ul>
      </td>
    </tr>
    <tr>
      <td>Update entity attributes</td>
      <td>
        <ul>
          <li><code>PROPPATCH /entities/$id</code> with XML body of properties to change</li>
          <li>Status: <code>207 Multi-Status</code></li>
        </ul>
      </td>
    </tr>
    <tr>
      <td>Delete entity</td>
      <td colspan="2">
        <ul>
          <li><code>DELETE /entities/$id</code></li>
          <li>Status: <code>204 No Content</code></li>
        </ul>
      </td>
    </tr>
    <tr>
      <td>List entities</td>
      <td>
        <ul>
          <li><code>PROPFIND /entities</code> with XML body of properties to fetch</li>
          <li>Status: <code>207 Multi-Status</code> XML response</li>
        </ul>
      </td>
      <td>
        <ul>
          <li><code>GET /entities</code></li>
          <li>Status: <code>200 OK</code> JSON array</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td>Get entity</td>
      <td>
        <ul>
          <li><code>GET /entities/$id</code></li>
          <li>Status: <code>200 OK</code> with entity body</li>
        </ul>
      </td>
      <td rowspan="2">
        <ul>
          <li><code>GET /entities/$id</code></li>
          <li>Status: <code>200 OK</code> JSON body</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td>Get entity attributes</td>
      <td>
        <ul>
          <li><code>PROPFIND /entities/$id</code> with XML body of properties to fetch</li>
          <li>Status: <code>207 Multi-Status</code> XML response</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td>Notes</td>
      <td>
        <ul>
          <li>Cannot always set properties at creation time; use subsequent <code>PROPPATCH</code></li>
        </ul>
      </td>
      <td>
        <ul>
          <li>No separation of entity body vs. WebDAV properties</li>
          <li>Entities can be collections or items (for collections: <code>/entities/$collectionId/$itemId</code>)</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>
</div>
