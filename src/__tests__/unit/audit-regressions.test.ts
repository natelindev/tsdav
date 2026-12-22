import { describe, expect, it, vi } from 'vitest';
import {
  DAVClient,
  calendarMultiGet,
  collectionQuery,
  createAccount,
  createDAVClient,
  davRequest,
  fetchAddressBooks,
  fetchCalendarObjects,
  fetchCalendarUserAddresses,
  fetchCalendars,
  fetchHomeUrl,
  fetchVCards,
  getBasicAuthHeaders,
  getBearerAuthHeaders,
  isCollectionDirty,
  makeCollection,
  smartCollectionSyncDetailed,
  supportedReportSet,
  syncCalendars,
  syncCalendarsDetailed,
  urlMatches,
} from '../../index';
import { createDigestFetch } from '../../util/digestAuth';
import { fetch as runtimeFetch } from '../../util/fetch';
import { diffDAVObjects } from '../../util/syncHelpers';
import { parseDigestParams } from '../../util/__tests__/digestServer';

const xmlResponse = (body: string, status = 207) =>
  new Response(body, { status, headers: { 'content-type': 'application/xml' } });

describe('audit regressions', () => {
  describe('cross-host / sharded discovery base URLs', () => {
    it('resolves fetchHomeUrl and fetchCalendarUserAddresses against principalUrl origin', async () => {
      const account = {
        accountType: 'caldav' as const,
        serverUrl: 'https://caldav.icloud.com/',
        rootUrl: 'https://caldav.icloud.com/',
        principalUrl: 'https://p42-caldav.icloud.com/12345/principal/',
      };

      const homeUrl = await fetchHomeUrl({
        account,
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
            <d:response>
              <d:href>/12345/principal/</d:href>
              <d:propstat>
                <d:prop><c:calendar-home-set><d:href>/12345/calendars/</d:href></c:calendar-home-set></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`),
      });
      expect(homeUrl).toBe('https://p42-caldav.icloud.com/12345/calendars/');

      const addresses = await fetchCalendarUserAddresses({
        account,
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
            <d:response>
              <d:href>/12345/principal/</d:href>
              <d:propstat>
                <d:prop>
                  <c:calendar-user-address-set>
                    <d:href><![CDATA[mailto:alice@example.com]]></d:href>
                    <d:href>urn:uuid:12345</d:href>
                  </c:calendar-user-address-set>
                </d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`),
      });
      expect(addresses).toEqual(['mailto:alice@example.com', 'urn:uuid:12345']);

      const slashlessHome = await fetchHomeUrl({
        account: {
          accountType: 'caldav',
          serverUrl: 'https://caldav.example.com/',
          rootUrl: 'https://caldav.example.com/',
          principalUrl: 'https://caldav.example.com/principals/alice',
        },
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
            <d:response>
              <d:href>alice</d:href>
              <d:propstat>
                <d:prop><c:calendar-home-set><d:href>../calendars/</d:href></c:calendar-home-set></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`),
      });
      expect(slashlessHome).toBe('https://caldav.example.com/calendars/');
    });

    it('resolves fetchCalendars and fetchAddressBooks hrefs against homeUrl origin', async () => {
      const emptyReports = `<d:multistatus xmlns:d="DAV:"><d:response><d:href>/12345/calendars/work/</d:href><d:propstat><d:prop><d:supported-report-set/></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>`;

      let calCall = 0;
      const calendars = await fetchCalendars({
        account: {
          accountType: 'caldav',
          serverUrl: 'https://caldav.icloud.com/',
          rootUrl: 'https://caldav.icloud.com/',
          homeUrl: 'https://p42-caldav.icloud.com/12345/calendars/',
        },
        fetch: async () =>
          xmlResponse(
            calCall++ === 0
              ? `<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav" xmlns:ca="http://apple.com/ns/ical/">
                  <d:response>
                    <d:href>/12345/calendars/work/</d:href>
                    <d:propstat>
                      <d:prop>
                        <d:displayname>Work</d:displayname>
                        <d:resourcetype xmlns:cal="urn:ietf:params:xml:ns:caldav"><d:collection/><cal:calendar/></d:resourcetype>
                        <c:calendar-timezone><![CDATA[BEGIN:VCALENDAR\nBEGIN:VTIMEZONE\nTZID:UTC\nEND:VTIMEZONE\nEND:VCALENDAR]]></c:calendar-timezone>
                        <c:calendar-description><![CDATA[Team calendar]]></c:calendar-description>
                        <ca:calendar-color/>
                      </d:prop>
                      <d:status>HTTP/1.1 200 OK</d:status>
                    </d:propstat>
                  </d:response>
                </d:multistatus>`
              : emptyReports,
          ),
      });

      expect(calendars).toHaveLength(1);
      expect(calendars[0].url).toBe('https://p42-caldav.icloud.com/12345/calendars/work/');
      expect(calendars[0].timezone).toContain('TZID:UTC');
      expect(calendars[0].description).toBe('Team calendar');
      expect(calendars[0].calendarColor).toBeUndefined();
      expect(calendars[0].resourcetype).toEqual(['collection', 'calendar']);

      let abCall = 0;
      const addressBooks = await fetchAddressBooks({
        account: {
          accountType: 'carddav',
          serverUrl: 'https://contacts.icloud.com/',
          rootUrl: 'https://contacts.icloud.com/',
          homeUrl: 'https://p42-contacts.icloud.com/12345/carddavhome/',
        },
        fetch: async () =>
          xmlResponse(
            abCall++ === 0
              ? `<d:multistatus xmlns:d="DAV:">
                  <d:response>
                    <d:href>/12345/carddavhome/card/</d:href>
                    <d:propstat>
                      <d:prop>
                        <d:displayname><![CDATA[Contacts]]></d:displayname>
                        <d:resourcetype xmlns:card="urn:ietf:params:xml:ns:carddav"><d:collection/><card:addressbook/></d:resourcetype>
                      </d:prop>
                      <d:status>HTTP/1.1 200 OK</d:status>
                    </d:propstat>
                  </d:response>
                </d:multistatus>`
              : emptyReports,
          ),
      });

      expect(addressBooks).toHaveLength(1);
      expect(addressBooks[0].url).toBe('https://p42-contacts.icloud.com/12345/carddavhome/card/');
      expect(addressBooks[0].displayName).toBe('Contacts');
      expect(addressBooks[0].resourcetype).toEqual(['collection', 'addressbook']);
    });
  });

  describe('XML normalization and RFC 4918 multistatus edge cases', () => {
    it('extracts report names when <d:report> declares xmlns:* attributes', async () => {
      const reports = await supportedReportSet({
        collection: { url: 'https://example.com/cal/' },
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:">
            <d:response>
              <d:href>/cal/</d:href>
              <d:propstat>
                <d:prop>
                  <d:supported-report-set>
                    <d:supported-report>
                      <d:report xmlns:c="urn:ietf:params:xml:ns:caldav"><c:calendar-query/></d:report>
                    </d:supported-report>
                    <d:supported-report>
                      <d:report xmlns:d="DAV:"><d:sync-collection/></d:report>
                    </d:supported-report>
                  </d:supported-report-set>
                </d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`),
      });

      expect(reports).toEqual(['calendarQuery', 'syncCollection']);
    });

    it('expands RFC 4918 multi-href response blocks and handles CDATA href/status', async () => {
      const multiHref = await davRequest({
        url: 'https://example.com/cal/',
        init: { method: 'REPORT', body: {} },
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:">
            <d:response>
              <d:href>/cal/deleted1.ics</d:href>
              <d:href>/cal/deleted2.ics</d:href>
              <d:status>HTTP/1.1 404 Not Found</d:status>
            </d:response>
            <d:sync-token>tok-2</d:sync-token>
          </d:multistatus>`),
      });
      expect(multiHref).toHaveLength(2);
      expect(multiHref.map((r) => ({ href: r.href, status: r.status, ok: r.ok }))).toEqual([
        { href: '/cal/deleted1.ics', status: 404, ok: false },
        { href: '/cal/deleted2.ics', status: 404, ok: false },
      ]);

      const cdataRes = await davRequest({
        url: 'https://example.com/cal/',
        init: { method: 'PROPFIND', body: {} },
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:">
            <d:response>
              <d:href><![CDATA[/cal/1.ics]]></d:href>
              <d:propstat>
                <d:prop><d:getetag><![CDATA["e1"]]></d:getetag></d:prop>
                <d:status><![CDATA[HTTP/1.1 200 OK]]></d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`),
      });
      expect(cdataRes).toHaveLength(1);
      expect(cdataRes[0].href).toBe('/cal/1.ics');
      expect(cdataRes[0].ok).toBe(true);
      expect(cdataRes[0].propStats?.[0].status).toBe(200);

      const cdataForbidden = await davRequest({
        url: 'https://example.com/cal/',
        init: { method: 'PROPFIND', body: {} },
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:">
            <d:response>
              <d:href><![CDATA[/cal/secret.ics]]></d:href>
              <d:propstat>
                <d:prop><d:getetag/></d:prop>
                <d:status><![CDATA[HTTP/1.1 403 Forbidden]]></d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`),
      });
      expect(cdataForbidden).toHaveLength(1);
      expect(cdataForbidden[0].href).toBe('/cal/secret.ics');
      expect(cdataForbidden[0].status).toBe(403);
      expect(cdataForbidden[0].ok).toBe(false);
      expect(cdataForbidden[0].propStats?.[0].status).toBe(403);
      expect(cdataForbidden[0].propStats?.[0].ok).toBe(false);
    });

    it('omits default Content-Type on bodyless davRequest / makeCollection', async () => {
      const mockFetch = vi.fn().mockResolvedValue(new Response(null, { status: 201 }));
      await makeCollection({ url: 'https://example.com/newcol/', fetch: mockFetch });
      expect(mockFetch.mock.calls[0][1].body).toBeUndefined();
      expect(new Headers(mockFetch.mock.calls[0][1].headers).has('content-type')).toBe(false);
    });
  });

  describe('URL normalization and object fetching', () => {
    it('filters percent-encoded self-href in fetchVCards and createAccount(loadObjects)', async () => {
      let abCall = 0;
      const vcards = await fetchVCards({
        addressBook: { url: 'https://dav.example.com/addressbooks/alice%40example.com/contacts/' },
        fetch: async (_url, init) => {
          abCall += 1;
          if (abCall === 1) {
            return xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:card="urn:ietf:params:xml:ns:carddav">
              <d:response><d:href>/addressbooks/alice@example.com/contacts/</d:href><d:propstat><d:prop><d:getetag>"dir"</d:getetag></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response>
              <d:response><d:href>/addressbooks/alice@example.com/contacts/1.vcf</d:href><d:propstat><d:prop><d:getetag>"v1"</d:getetag></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response>
            </d:multistatus>`);
          }
          expect(String(init?.body)).not.toContain('/contacts/</d:href>');
          return xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:card="urn:ietf:params:xml:ns:carddav">
            <d:response><d:href>/addressbooks/alice@example.com/contacts/1.vcf</d:href><d:propstat><d:prop><d:getetag>"v1"</d:getetag><card:address-data>BEGIN:VCARD\nEND:VCARD</card:address-data></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response>
          </d:multistatus>`);
        },
      });
      expect(vcards).toHaveLength(1);
      expect(vcards[0].url).toContain('1.vcf');

      const account = await createAccount({
        account: {
          accountType: 'caldav',
          serverUrl: 'https://dav.example.com/',
          rootUrl: 'https://dav.example.com/',
          principalUrl: 'https://dav.example.com/principals/alice%40example.com/',
          homeUrl: 'https://dav.example.com/calendars/alice%40example.com/',
        },
        loadObjects: true,
        fetch: async (_url, init) => {
          const body = String(init?.body ?? '');
          if (body.includes('supported-report-set')) {
            return xmlResponse(
              '<d:multistatus xmlns:d="DAV:"><d:response><d:href>/calendars/alice%40example.com/work/</d:href><d:propstat><d:prop><d:supported-report-set/></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>',
            );
          }
          if (body.includes('resourcetype')) {
            return xmlResponse(
              '<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav"><d:response><d:href>/calendars/alice%40example.com/work/</d:href><d:propstat><d:prop><d:resourcetype><d:collection/><c:calendar/></d:resourcetype></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>',
            );
          }
          if (body.includes('calendar-query')) {
            return xmlResponse(`<d:multistatus xmlns:d="DAV:">
              <d:response><d:href>/calendars/alice@example.com/work/</d:href><d:propstat><d:prop><d:getetag>"dir"</d:getetag></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response>
              <d:response><d:href>/calendars/alice@example.com/work/e1.ics</d:href><d:propstat><d:prop><d:getetag>"e1"</d:getetag></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response>
            </d:multistatus>`);
          }
          expect(body).not.toContain('/work/</d:href>');
          return xmlResponse(
            '<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav"><d:response><d:href>/calendars/alice@example.com/work/e1.ics</d:href><d:propstat><d:prop><d:getetag>"e1"</d:getetag><c:calendar-data>BEGIN:VCALENDAR\nEND:VCALENDAR</c:calendar-data></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>',
          );
        },
      });
      expect(account.calendars?.[0].objects).toHaveLength(1);
    });

    it('resolves relative object filenames starting with "http" cleanly', async () => {
      const objs = await fetchCalendarObjects({
        calendar: { url: 'https://example.com/cal/' },
        objectUrls: ['http-meeting.ics'],
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
            <d:response>
              <d:href>/cal/http-meeting.ics</d:href>
              <d:propstat>
                <d:prop><d:getetag>"1"</d:getetag><c:calendar-data>BEGIN:VCALENDAR\nEND:VCALENDAR</c:calendar-data></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`),
      });
      expect(objs).toHaveLength(1);
      expect(objs[0].url).toBe('https://example.com/cal/http-meeting.ics');

      const vcards = await fetchVCards({
        addressBook: { url: 'https://example.com/ab/' },
        objectUrls: ['http-contact.vcf'],
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:card="urn:ietf:params:xml:ns:carddav">
            <d:response>
              <d:href>/ab/http-contact.vcf</d:href>
              <d:propstat>
                <d:prop><d:getetag>"1"</d:getetag><card:address-data>BEGIN:VCARD\nEND:VCARD</card:address-data></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`),
      });
      expect(vcards).toHaveLength(1);
      expect(vcards[0].url).toBe('https://example.com/ab/http-contact.vcf');
    });

    it('invokes stateful urlFilter only once per href in single-query fetchCalendarObjects and fetchVCards', async () => {
      const seenCal = new Set<string>();
      const calFilter = vi.fn((url: string) => {
        if (seenCal.has(url)) return false;
        seenCal.add(url);
        return url.endsWith('.ics');
      });
      const calObjects = await fetchCalendarObjects({
        calendar: { url: 'https://example.com/cal/' },
        useMultiGet: false,
        urlFilter: calFilter,
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
            <d:response>
              <d:href>/cal/e1.ics</d:href>
              <d:propstat>
                <d:prop><d:getetag>"1"</d:getetag><c:calendar-data>BEGIN:VCALENDAR\nUID:1\nEND:VCALENDAR</c:calendar-data></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
            <d:response>
              <d:href>/cal/e1.ics</d:href>
              <d:propstat>
                <d:prop><d:getetag>"1"</d:getetag><c:calendar-data>BEGIN:VCALENDAR\nUID:1\nEND:VCALENDAR</c:calendar-data></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`),
      });
      expect(calObjects).toHaveLength(1);
      expect(calObjects[0].url).toBe('https://example.com/cal/e1.ics');
      expect(calFilter).toHaveBeenCalledTimes(2);

      const seenVCard = new Set<string>();
      const vcardFilter = vi.fn((url: string) => {
        if (seenVCard.has(url)) return false;
        seenVCard.add(url);
        return url.endsWith('.vcf');
      });
      const vcards = await fetchVCards({
        addressBook: { url: 'https://example.com/ab/' },
        useMultiGet: false,
        urlFilter: vcardFilter,
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:card="urn:ietf:params:xml:ns:carddav">
            <d:response>
              <d:href>/ab/c1.vcf</d:href>
              <d:propstat>
                <d:prop><d:getetag>"1"</d:getetag><card:address-data>BEGIN:VCARD\nUID:1\nEND:VCARD</card:address-data></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
            <d:response>
              <d:href>/ab/c1.vcf</d:href>
              <d:propstat>
                <d:prop><d:getetag>"1"</d:getetag><card:address-data>BEGIN:VCARD\nUID:1\nEND:VCARD</card:address-data></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`),
      });
      expect(vcards).toHaveLength(1);
      expect(vcards[0].url).toBe('https://example.com/ab/c1.vcf');
      expect(vcardFilter).toHaveBeenCalledTimes(2);
    });

    it('preserves RFC 3986 resolution in urlMatches and handles slashless collections at collection call sites', async () => {
      expect(
        urlMatches(
          'https://example.com/principals/bob',
          'bob',
          'https://example.com/principals/alice',
        ),
      ).toBe(true);
      expect(
        urlMatches(
          'https://example.com/principals/alice/bob',
          'bob',
          'https://example.com/principals/alice',
        ),
      ).toBe(false);

      for (const selfHref of ['.', 'cal']) {
        const dirty = await isCollectionDirty({
          collection: { url: 'https://example.com/dav/cal', ctag: 'c1' },
          fetch: async () =>
            xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:cs="http://calendarserver.org/ns/">
              <d:response>
                <d:href>${selfHref}</d:href>
                <d:propstat>
                  <d:prop><cs:getctag>c2</cs:getctag></d:prop>
                  <d:status>HTTP/1.1 200 OK</d:status>
                </d:propstat>
              </d:response>
            </d:multistatus>`),
        });
        expect(dirty).toEqual({ isDirty: true, newCtag: 'c2' });

        const emptyQuery = await collectionQuery({
          url: 'https://example.com/dav/cal',
          body: { 'calendar-query': {} },
          defaultNamespace: 'c',
          fetch: async () =>
            xmlResponse(`<d:multistatus xmlns:d="DAV:">
              <d:response>
                <d:href>${selfHref}</d:href>
                <d:status>HTTP/1.1 404 Not Found</d:status>
              </d:response>
            </d:multistatus>`),
        });
        expect(emptyQuery).toEqual([]);
      }

      // A genuine child 404 on a slashless collection must NOT be swallowed as an empty query.
      await expect(
        collectionQuery({
          url: 'https://example.com/dav/cal',
          body: { 'calendar-query': {} },
          defaultNamespace: 'c',
          fetch: async () =>
            xmlResponse(`<d:multistatus xmlns:d="DAV:">
              <d:response>
                <d:href>event.ics</d:href>
                <d:status>HTTP/1.1 404 Not Found</d:status>
              </d:response>
            </d:multistatus>`),
        }),
      ).rejects.toThrow('Collection query failed: 404');
    });
  });

  describe('sync correctness', () => {
    it('strips internal callbacks from syncCalendars output so results are structuredClone-safe', async () => {
      const fetch = vi.fn().mockImplementation(async (_url, init) => {
        const body = String(init?.body ?? '');
        if (body.includes('supported-report-set')) {
          return xmlResponse(
            '<d:multistatus xmlns:d="DAV:"><d:response><d:href>/cal/</d:href><d:propstat><d:prop><d:supported-report-set><d:supported-report><d:report><d:sync-collection/></d:report></d:supported-report></d:supported-report-set></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>',
          );
        }
        if (body.includes('resourcetype')) {
          return xmlResponse(
            '<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav" xmlns:cs="http://calendarserver.org/ns/"><d:response><d:href>/cal/</d:href><d:propstat><d:prop><d:resourcetype><d:collection/><c:calendar/></d:resourcetype><cs:getctag>c2</cs:getctag><d:sync-token>t2</d:sync-token></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>',
          );
        }
        // sync-collection REPORT should request getetag without redundant calendar-data
        expect(body).not.toContain('calendar-data');
        return xmlResponse(
          '<d:multistatus xmlns:d="DAV:"><d:sync-token>t2</d:sync-token></d:multistatus>',
        );
      });

      const synced = await syncCalendars({
        oldCalendars: [
          { url: 'https://example.com/cal/', ctag: 'c1', syncToken: 't1', objects: [] },
        ],
        account: {
          accountType: 'caldav',
          serverUrl: 'https://example.com/',
          rootUrl: 'https://example.com/',
          homeUrl: 'https://example.com/',
        },
        fetch,
      });

      expect(synced[0].objectMultiGet).toBeUndefined();
      expect(synced[0].fetchObjects).toBeUndefined();
      expect(() => structuredClone(synced)).not.toThrow();
    });

    it('fetches updated objects in basic fallback when syncToken changed while ctag stayed the same', async () => {
      const fetch = vi.fn().mockImplementation(async (_url, init) => {
        const body = String(init?.body ?? '');
        if (body.includes('supported-report-set')) {
          return xmlResponse(
            '<d:multistatus xmlns:d="DAV:"><d:response><d:href>/cal/</d:href><d:propstat><d:prop><d:supported-report-set/></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>',
          );
        }
        if (body.includes('resourcetype')) {
          return xmlResponse(
            '<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav" xmlns:cs="http://calendarserver.org/ns/"><d:response><d:href>/cal/</d:href><d:propstat><d:prop><d:resourcetype><d:collection/><c:calendar/></d:resourcetype><cs:getctag>c1</cs:getctag><d:sync-token>t2</d:sync-token></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>',
          );
        }
        if (body.includes('getctag')) {
          return xmlResponse(
            '<d:multistatus xmlns:d="DAV:" xmlns:cs="http://calendarserver.org/ns/"><d:response><d:href>/cal/</d:href><d:propstat><d:prop><cs:getctag>c1</cs:getctag></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>',
          );
        }
        if (body.includes('calendar-query')) {
          return xmlResponse(
            '<d:multistatus xmlns:d="DAV:"><d:response><d:href>/cal/new.ics</d:href><d:propstat><d:prop><d:getetag>"e2"</d:getetag></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>',
          );
        }
        return xmlResponse(
          '<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav"><d:response><d:href>/cal/new.ics</d:href><d:propstat><d:prop><d:getetag>"e2"</d:getetag><c:calendar-data>BEGIN:VCALENDAR\nEND:VCALENDAR</c:calendar-data></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>',
        );
      });

      const result = await syncCalendarsDetailed({
        oldCalendars: [
          { url: 'https://example.com/cal/', ctag: 'c1', syncToken: 't1', objects: [] },
        ],
        account: {
          accountType: 'caldav',
          serverUrl: 'https://example.com/',
          rootUrl: 'https://example.com/',
          homeUrl: 'https://example.com/',
        },
        fetch,
      });

      expect(result.updated).toHaveLength(1);
      expect(result.updated[0].syncToken).toBe('t2');
      expect(result.updated[0].objects).toHaveLength(1);
      expect(result.updated[0].objects?.[0].url).toBe('https://example.com/cal/new.ics');
    });

    it('detects updates in diffDAVObjects when etag is missing or unchanged on incremental sync', () => {
      const base = 'https://example.com/cal/';
      const missingEtag = diffDAVObjects(
        [{ url: `${base}a.ics`, data: 'old' }],
        [{ url: `${base}a.ics`, data: 'new' }],
        base,
      );
      expect(missingEtag.updated).toEqual([{ url: `${base}a.ics`, data: 'new' }]);
      expect(missingEtag.unchanged).toEqual([]);

      const incrementalSameEtag = diffDAVObjects(
        [{ url: `${base}a.ics`, etag: 'W/"1"', data: 'old' }],
        [{ url: `${base}a.ics`, etag: 'W/"1"', data: 'new' }],
        base,
        true,
      );
      expect(incrementalSameEtag.updated).toEqual([
        { url: `${base}a.ics`, etag: 'W/"1"', data: 'new' },
      ]);

      const metadataOnlySameEtag = diffDAVObjects(
        [{ url: `${base}a.ics`, etag: 'W/"1"', data: 'BEGIN:VCALENDAR\nEND:VCALENDAR' }],
        [{ url: `${base}a.ics`, etag: 'W/"1"' }],
        base,
        true,
      );
      expect(metadataOnlySameEtag.updated).toEqual([]);
      expect(metadataOnlySameEtag.unchanged).toEqual([
        { url: `${base}a.ics`, etag: 'W/"1"', data: 'BEGIN:VCALENDAR\nEND:VCALENDAR' },
      ]);
    });

    it('handles multi-href 404 deletions, unavailable getetag propstat, and failed propstat in smartCollectionSyncDetailed', async () => {
      const result = await smartCollectionSyncDetailed({
        collection: {
          url: 'https://example.com/cal/',
          syncToken: 't1',
          reports: ['syncCollection'],
          objects: [
            { url: 'https://example.com/cal/a.ics', etag: '"1"' },
            { url: 'https://example.com/cal/b.ics', etag: '"2"' },
          ],
          objectMultiGet: calendarMultiGet,
        },
        account: {
          accountType: 'caldav',
          serverUrl: 'https://example.com/',
          homeUrl: 'https://example.com/',
        },
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:">
            <d:response>
              <d:href>/cal/a.ics</d:href>
              <d:href>/cal/b.ics</d:href>
              <d:status>HTTP/1.1 404 Not Found</d:status>
            </d:response>
            <d:sync-token>t2</d:sync-token>
          </d:multistatus>`),
      });

      expect(result.objects.deleted.map((d) => d.url)).toEqual([
        'https://example.com/cal/a.ics',
        'https://example.com/cal/b.ics',
      ]);
      expect(result.syncToken).toBe('t2');

      // Live resource whose getetag propstat returns 404 must be fetched, not deleted.
      let missingEtagCall = 0;
      const fetchedOnMissingEtag = await smartCollectionSyncDetailed({
        collection: {
          url: 'https://example.com/cal/',
          syncToken: 't1',
          reports: ['syncCollection'],
          objects: [{ url: 'https://example.com/cal/live.ics', etag: '"1"', data: 'old' }],
          objectMultiGet: calendarMultiGet,
        },
        account: {
          accountType: 'caldav',
          serverUrl: 'https://example.com/',
          homeUrl: 'https://example.com/',
        },
        fetch: async () => {
          missingEtagCall += 1;
          if (missingEtagCall === 1) {
            return xmlResponse(`<d:multistatus xmlns:d="DAV:">
              <d:response>
                <d:href>/cal/live.ics</d:href>
                <d:propstat>
                  <d:prop><d:getetag/></d:prop>
                  <d:status>HTTP/1.1 404 Not Found</d:status>
                </d:propstat>
              </d:response>
              <d:sync-token>t2</d:sync-token>
            </d:multistatus>`);
          }
          return xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
            <d:response>
              <d:href>/cal/live.ics</d:href>
              <d:propstat>
                <d:prop><c:calendar-data>new-body</c:calendar-data></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`);
        },
      });
      expect(fetchedOnMissingEtag.objects.deleted).toEqual([]);
      expect(fetchedOnMissingEtag.objects.updated).toEqual([
        { url: 'https://example.com/cal/live.ics', etag: undefined, data: 'new-body' },
      ]);

      // A 403 propstat must fail explicitly rather than deleting or advancing the sync token.
      await expect(
        smartCollectionSyncDetailed({
          collection: {
            url: 'https://example.com/cal/',
            syncToken: 't1',
            reports: ['syncCollection'],
            objects: [{ url: 'https://example.com/cal/live.ics', etag: '"1"', data: 'old' }],
            objectMultiGet: calendarMultiGet,
          },
          account: {
            accountType: 'caldav',
            serverUrl: 'https://example.com/',
            homeUrl: 'https://example.com/',
          },
          fetch: async () =>
            xmlResponse(`<d:multistatus xmlns:d="DAV:">
              <d:response>
                <d:href>/cal/live.ics</d:href>
                <d:propstat>
                  <d:prop><d:getetag/></d:prop>
                  <d:status>HTTP/1.1 403 Forbidden</d:status>
                </d:propstat>
              </d:response>
              <d:sync-token>t2</d:sync-token>
            </d:multistatus>`),
        }),
      ).rejects.toThrow('Collection sync failed: 403 Forbidden');
    });
  });

  describe('Digest domain scope, auth helpers, client precedence, and dynamic fetch', () => {
    it('answers a 401 retry when domain="/dav/" is returned for /dav, and never leaks to /dav-public', async () => {
      const calls: Array<{ url: string; auth: string | null }> = [];
      const digestFetch = createDigestFetch({
        credentials: { username: 'alice', password: 'secret' },
        fetch: async (input, init) => {
          const url = String(input);
          const auth = new Headers(init?.headers).get('authorization');
          calls.push({ url, auth });
          if (url === 'https://dav.example.com/dav' && !auth) {
            return new Response(null, {
              status: 401,
              headers: {
                'www-authenticate': 'Digest realm="DAV", domain="/dav/", nonce="n1", qop="auth"',
              },
            });
          }
          if (url === 'https://dav.example.com/sub' && !auth) {
            return new Response(null, {
              status: 401,
              headers: {
                'www-authenticate': 'Digest realm="SUB", domain="/sub", nonce="n2", qop="auth"',
              },
            });
          }
          return new Response(null, { status: 200 });
        },
      });

      const res1 = await digestFetch('https://dav.example.com/dav', { method: 'PROPFIND' });
      expect(res1.status).toBe(200);
      expect(calls[1].auth).toMatch(/^Digest /);

      await digestFetch('https://dav.example.com/dav-public/info', { method: 'GET' });
      expect(calls[calls.length - 1]).toEqual({
        url: 'https://dav.example.com/dav-public/info',
        auth: null,
      });

      await digestFetch('https://dav.example.com/sub', { method: 'PROPFIND' });
      await digestFetch('https://dav.example.com/sub-public/info', { method: 'GET' });
      expect(calls[calls.length - 1]).toEqual({
        url: 'https://dav.example.com/sub-public/info',
        auth: null,
      });
    });

    it('preserves query restrictions in Digest domain scopes and realm selection', async () => {
      const calls: Array<{ url: string; realm?: string }> = [];
      const digestFetch = createDigestFetch({
        credentials: { username: 'alice', password: 'secret' },
        fetch: async (input, init) => {
          const url = String(input);
          const parsed = new URL(url);
          const auth = new Headers(init?.headers).get('authorization');
          const realm = auth ? parseDigestParams(auth).realm : undefined;
          calls.push({ url, realm });

          if (parsed.pathname === '/dav' && parsed.search === '?tenant=1') {
            if (realm === 't1') return new Response(null, { status: 200 });
            return new Response(null, {
              status: 401,
              headers: {
                'www-authenticate':
                  'Digest realm="t1", domain="/dav?tenant=1", nonce="n-t1", qop="auth"',
              },
            });
          }
          if (parsed.pathname === '/' && parsed.search === '?tenant=1') {
            if (realm === 'root-t1') return new Response(null, { status: 200 });
            return new Response(null, {
              status: 401,
              headers: {
                'www-authenticate':
                  'Digest realm="root-t1", domain="/?tenant=1", nonce="n-rt1", qop="auth"',
              },
            });
          }
          return new Response(null, { status: 200 });
        },
      });

      await digestFetch('https://dav.example.com/dav?tenant=1');
      await digestFetch('https://dav.example.com/dav?tenant=2');
      expect(calls[calls.length - 1]).toEqual({
        url: 'https://dav.example.com/dav?tenant=2',
        realm: undefined,
      });

      await digestFetch('https://dav.example.com/?tenant=1');
      await digestFetch('https://dav.example.com/?tenant=2');
      expect(calls[calls.length - 1]).toEqual({
        url: 'https://dav.example.com/?tenant=2',
        realm: undefined,
      });
      await digestFetch('https://dav.example.com/other');
      expect(calls[calls.length - 1]).toEqual({
        url: 'https://dav.example.com/other',
        realm: undefined,
      });
      // Re-requesting the exact query-qualified URI still authenticates preemptively with t1.
      const before = calls.length;
      const res = await digestFetch('https://dav.example.com/dav?tenant=1');
      expect(res.status).toBe(200);
      expect(calls.length).toBe(before + 1);
      expect(calls[before].realm).toBe('t1');
    });

    it('assigns distinct nonce counts when concurrent requests receive the same Digest challenge', async () => {
      let releaseChallenges!: () => void;
      const bothChallenged = new Promise<void>((resolve) => {
        releaseChallenges = resolve;
      });
      let unauthCount = 0;
      const retryNcs: string[] = [];

      const digestFetch = createDigestFetch({
        credentials: { username: 'alice', password: 'secret' },
        fetch: async (_input, init) => {
          const auth = new Headers(init?.headers).get('authorization');
          if (!auth) {
            unauthCount += 1;
            if (unauthCount === 2) releaseChallenges();
            await bothChallenged;
            return new Response('unauthorized', {
              status: 401,
              headers: {
                'www-authenticate':
                  'Digest realm="DAV", domain="/dav/", nonce="shared-n", qop="auth"',
              },
            });
          }
          retryNcs.push(parseDigestParams(auth).nc);
          return new Response('ok', { status: 200 });
        },
      });

      const [r1, r2] = await Promise.all([
        digestFetch('https://dav.example.com/dav/a.ics'),
        digestFetch('https://dav.example.com/dav/b.ics'),
      ]);
      expect(r1.status).toBe(200);
      expect(r2.status).toBe(200);
      expect(retryNcs.sort()).toEqual(['00000001', '00000002']);
    });

    it('prefers the longest matching realm scope on the same origin', async () => {
      const calls: Array<{ url: string; realm?: string }> = [];
      const digestFetch = createDigestFetch({
        credentials: { username: 'alice', password: 'secret' },
        fetch: async (input, init) => {
          const url = String(input);
          const auth = new Headers(init?.headers).get('authorization');
          const realm = auth ? parseDigestParams(auth).realm : undefined;
          calls.push({ url, realm });
          const expectedRealm = new URL(url).pathname.startsWith('/cal/') ? 'cal' : 'root';
          if (realm === expectedRealm) return new Response(null, { status: 200 });
          const domain = expectedRealm === 'cal' ? '/cal/' : '/';
          return new Response(null, {
            status: 401,
            headers: {
              'www-authenticate': `Digest realm="${expectedRealm}", domain="${domain}", nonce="${expectedRealm}-n", qop="auth"`,
            },
          });
        },
      });

      await digestFetch('https://dav.example.com/cal/a.ics');
      await digestFetch('https://dav.example.com/root.txt');
      // After challenging "/" more recently, "/cal/b.ics" should still pick realm "cal" immediately.
      const before = calls.length;
      const res = await digestFetch('https://dav.example.com/cal/b.ics');
      expect(res.status).toBe(200);
      expect(calls.length).toBe(before + 1);
      expect(calls[before].realm).toBe('cal');
    });

    it('avoids encoding "undefined" when Basic or Bearer credentials are omitted', () => {
      expect(getBasicAuthHeaders({})).toEqual({
        authorization: 'Basic Og==',
      });
      expect(getBasicAuthHeaders({ username: 'only-user' })).toEqual({
        authorization: 'Basic b25seS11c2VyOg==',
      });
      expect(getBearerAuthHeaders({})).toEqual({});
    });

    it('preserves header precedence, case-insensitive overrides, exclusions, and non-header fetchOptions across DAVClient and createDAVClient', async () => {
      const discoveryResponse = xmlResponse(
        `<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
          <d:response>
            <d:href>/</d:href>
            <d:propstat>
              <d:prop>
                <d:current-user-principal><d:href>/principal/</d:href></d:current-user-principal>
              </d:prop>
              <d:status>HTTP/1.1 200 OK</d:status>
            </d:propstat>
          </d:response>
          <d:response>
            <d:href>/principal/</d:href>
            <d:propstat>
              <d:prop>
                <c:calendar-home-set><d:href>/calendars/</d:href></c:calendar-home-set>
              </d:prop>
              <d:status>HTTP/1.1 200 OK</d:status>
            </d:propstat>
          </d:response>
        </d:multistatus>`,
      );

      for (const mode of ['class', 'factory'] as const) {
        const calls: Array<{ url: string; init?: RequestInit }> = [];
        const mockFetch = vi
          .fn()
          .mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
            calls.push({ url: String(input), init });
            return discoveryResponse.clone();
          });
        const clientOptions = {
          serverUrl: 'https://example.com/',
          credentials: { username: 'u', password: 'p' },
          authMethod: 'Basic' as const,
          defaultAccountType: 'caldav' as const,
          fetchOptions: {
            headers: { 'X-App': 'client-default', 'X-Keep': 'yes', 'X-Drop': 'bye' },
          },
          fetch: mockFetch,
        };

        const client =
          mode === 'class' ? new DAVClient(clientOptions) : await createDAVClient(clientOptions);
        if (mode === 'class') {
          await (client as DAVClient).login();
        }

        const before = calls.length;
        const controller = new AbortController();
        await client.davRequest({
          url: 'https://example.com/a.ics',
          init: {
            method: 'PROPFIND',
            body: {},
            headers: { 'x-app': 'per-call', Authorization: 'Bearer custom-token' },
          },
          headersToExclude: ['x-drop'],
          fetchOptions: { signal: controller.signal },
        });

        const sentInit = calls[before].init;
        const headers = new Headers(sentInit?.headers);
        expect(headers.get('x-app')).toBe('per-call');
        expect(headers.get('x-keep')).toBe('yes');
        expect(headers.get('authorization')).toBe('Bearer custom-token');
        expect(headers.has('x-drop')).toBe(false);
        expect(sentInit?.signal).toBe(controller.signal);
      }
    });

    it('lists vCards via PROPFIND Depth 1 end-to-end and rejects non-multistatus listing errors', async () => {
      const methods: string[] = [];
      const mockFetch = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
        methods.push(String(init?.method));
        const body = String(init?.body ?? '');
        if (init?.method === 'PROPFIND') {
          expect(new Headers(init.headers).get('depth')).toBe('1');
          expect(body).toContain('getetag');
          expect(body).toContain('resourcetype');
          return xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:card="urn:ietf:params:xml:ns:carddav">
            <d:response>
              <d:href>/ab/contacts/</d:href>
              <d:propstat>
                <d:prop><d:resourcetype><d:collection/><card:addressbook/></d:resourcetype></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
            <d:response>
              <d:href>/ab/contacts/sub/</d:href>
              <d:propstat>
                <d:prop><d:resourcetype><d:collection/></d:resourcetype></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
            <d:response>
              <d:href>/ab/contacts/no-fn.vcf</d:href>
              <d:propstat>
                <d:prop><d:getetag>"v1"</d:getetag><d:resourcetype/></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`);
        }
        expect(init?.method).toBe('REPORT');
        expect(body).toContain('addressbook-multiget');
        expect(body).not.toContain('addressbook-query');
        expect(body).not.toContain('/ab/contacts/sub/');
        return xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:card="urn:ietf:params:xml:ns:carddav">
          <d:response>
            <d:href>/ab/contacts/no-fn.vcf</d:href>
            <d:propstat>
              <d:prop>
                <d:getetag>"v1"</d:getetag>
                <card:address-data>BEGIN:VCARD\nVERSION:3.0\nUID:no-fn\nEND:VCARD</card:address-data>
              </d:prop>
              <d:status>HTTP/1.1 200 OK</d:status>
            </d:propstat>
          </d:response>
        </d:multistatus>`);
      });

      const client = new DAVClient({
        serverUrl: 'https://example.com/',
        credentials: { username: 'alice', password: 'secret' },
        authMethod: 'Basic',
        fetch: mockFetch,
      });

      const vcards = await client.fetchVCards({
        addressBook: { url: 'https://example.com/ab/contacts/' },
      });

      expect(methods).toEqual(['PROPFIND', 'REPORT']);
      expect(vcards).toEqual([
        {
          url: 'https://example.com/ab/contacts/no-fn.vcf',
          etag: '"v1"',
          data: 'BEGIN:VCARD\nVERSION:3.0\nUID:no-fn\nEND:VCARD',
        },
      ]);

      await expect(
        fetchVCards({
          addressBook: { url: 'https://example.com/ab/contacts/' },
          fetch: async () =>
            new Response('<html>login</html>', {
              status: 200,
              headers: { 'content-type': 'text/html' },
            }),
        }),
      ).rejects.toThrow('VCard fetch failed: expected a DAV multistatus response');

      await expect(
        fetchVCards({
          addressBook: { url: 'https://example.com/ab/contacts/' },
          fetch: async () => new Response('Server Error', { status: 500, statusText: 'Error' }),
        }),
      ).rejects.toThrow('VCard fetch failed: 500 Error');
    });

    it('completes DAVClient.login() and fetchCalendarUserAddresses against cPanel Depth: 0 "/" principal hrefs (#291)', async () => {
      const mockFetch = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
        const target = String(url);
        const body = String(init?.body ?? '');
        if (target.includes('/.well-known/')) {
          return new Response('', { status: 404 });
        }
        if (body.includes('current-user-principal')) {
          return xmlResponse(`<?xml version="1.0" encoding="UTF-8"?>
            <D:multistatus xmlns:D="DAV:">
              <D:response>
                <D:href>/calendars/user@example.com/calendar/</D:href>
                <D:propstat>
                  <D:prop>
                    <D:current-user-principal>
                      <D:href>/principals/user@example.com/</D:href>
                    </D:current-user-principal>
                  </D:prop>
                  <D:status>HTTP/1.1 200 OK</D:status>
                </D:propstat>
              </D:response>
            </D:multistatus>`);
        }
        if (body.includes('calendar-home-set')) {
          return xmlResponse(`<?xml version="1.0" encoding="UTF-8"?>
            <D:multistatus xmlns:D="DAV:" xmlns:C="urn:ietf:params:xml:ns:caldav">
              <D:response>
                <D:href>/</D:href>
                <D:propstat>
                  <D:prop>
                    <C:calendar-home-set>
                      <D:href>/calendars/user@example.com/</D:href>
                    </C:calendar-home-set>
                  </D:prop>
                  <D:status>HTTP/1.1 200 OK</D:status>
                </D:propstat>
              </D:response>
            </D:multistatus>`);
        }
        if (body.includes('calendar-user-address-set')) {
          return xmlResponse(`<?xml version="1.0" encoding="UTF-8"?>
            <D:multistatus xmlns:D="DAV:" xmlns:C="urn:ietf:params:xml:ns:caldav">
              <D:response>
                <D:href>/</D:href>
                <D:propstat>
                  <D:prop>
                    <C:calendar-user-address-set>
                      <D:href>mailto:user@example.com</D:href>
                    </C:calendar-user-address-set>
                  </D:prop>
                  <D:status>HTTP/1.1 200 OK</D:status>
                </D:propstat>
              </D:response>
            </D:multistatus>`);
        }
        throw new Error(`Unexpected request: ${target}`);
      });

      const client = new DAVClient({
        serverUrl: 'https://example.com:2080/calendars/user@example.com/calendar/',
        credentials: { username: 'user@example.com', password: 'secret' },
        authMethod: 'Basic',
        defaultAccountType: 'caldav',
        fetch: mockFetch,
      });

      await client.login();
      expect(client.account?.principalUrl).toBe(
        'https://example.com:2080/principals/user@example.com/',
      );
      expect(client.account?.homeUrl).toBe('https://example.com:2080/calendars/user@example.com/');

      const addresses = await client.fetchCalendarUserAddresses();
      expect(addresses).toEqual(['mailto:user@example.com']);
    });

    it('filters collection self-entries and sub-collections in fetchCalendarObjects with permissive urlFilter', async () => {
      let step = 0;
      const objects = await fetchCalendarObjects({
        calendar: { url: 'https://example.com/dav/user%40host/work/' },
        urlFilter: () => true,
        fetch: async (_url, init) => {
          step += 1;
          const body = String(init?.body ?? '');
          if (step === 1) {
            return xmlResponse(`<d:multistatus xmlns:d="DAV:">
              <d:response>
                <d:href>/dav/user@host/work/</d:href>
                <d:propstat><d:prop><d:getetag>"dir"</d:getetag></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat>
              </d:response>
              <d:response>
                <d:href>/dav/user@host/work/sub/</d:href>
                <d:propstat><d:prop><d:resourcetype><d:collection/></d:resourcetype></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat>
              </d:response>
              <d:response>
                <d:href>/dav/user@host/work/uid-without-ext</d:href>
                <d:propstat><d:prop><d:getetag>"e1"</d:getetag></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat>
              </d:response>
            </d:multistatus>`);
          }
          expect(body).not.toContain('/work/</d:href>');
          expect(body).not.toContain('/work/sub/</d:href>');
          return xmlResponse(`<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
            <d:response>
              <d:href>/dav/user%40host/work/uid-without-ext</d:href>
              <d:propstat>
                <d:prop><d:getetag>"e1"</d:getetag><c:calendar-data>BEGIN:VCALENDAR\nEND:VCALENDAR</c:calendar-data></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`);
        },
      });

      expect(objects).toEqual([
        {
          url: 'https://example.com/dav/user%40host/work/uid-without-ext',
          etag: '"e1"',
          data: 'BEGIN:VCALENDAR\nEND:VCALENDAR',
        },
      ]);
    });

    it('prefers matching href in multi-response Depth: 0 PROPFIND for fetchPrincipalUrl and supportedReportSet', async () => {
      const account = await createAccount({
        account: {
          serverUrl: 'https://example.com/dav/',
          rootUrl: 'https://example.com/dav/',
          homeUrl: 'https://example.com/calendars/alice/',
          accountType: 'caldav',
        },
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:">
            <d:response>
              <d:href>/dav/other/</d:href>
              <d:propstat>
                <d:prop><d:current-user-principal><d:href>/principals/wrong/</d:href></d:current-user-principal></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
            <d:response>
              <d:href>/dav/</d:href>
              <d:propstat>
                <d:prop><d:current-user-principal><d:href>/principals/alice/</d:href></d:current-user-principal></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`),
      });
      expect(account.principalUrl).toBe('https://example.com/principals/alice/');

      const reports = await supportedReportSet({
        collection: { url: 'https://example.com/calendars/alice/work/' },
        fetch: async () =>
          xmlResponse(`<d:multistatus xmlns:d="DAV:">
            <d:response>
              <d:href>/calendars/alice/other/</d:href>
              <d:propstat>
                <d:prop><d:supported-report-set><d:supported-report><d:report><d:wrong-report/></d:report></d:supported-report></d:supported-report-set></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
            <d:response>
              <d:href>/calendars/alice/work/</d:href>
              <d:propstat>
                <d:prop><d:supported-report-set><d:supported-report><d:report><d:sync-collection/></d:report></d:supported-report></d:supported-report-set></d:prop>
                <d:status>HTTP/1.1 200 OK</d:status>
              </d:propstat>
            </d:response>
          </d:multistatus>`),
      });
      expect(reports).toEqual(['syncCollection']);
    });

    it('resolves globalThis.fetch dynamically after module import', async () => {
      const stub = vi.fn().mockResolvedValue(new Response('stubbed', { status: 200 }));
      vi.stubGlobal('fetch', stub);
      try {
        const res = await runtimeFetch('https://example.com/ping');
        expect(await res.text()).toBe('stubbed');
        expect(stub).toHaveBeenCalledTimes(1);
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });
});
