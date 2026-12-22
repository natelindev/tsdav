import { vi, describe, it, expect, beforeEach } from 'vitest';
import {
  collectionQuery,
  isCollectionDirty,
  makeCollection,
  smartCollectionSync,
  smartCollectionSyncDetailed,
  supportedReportSet,
  syncCollection,
} from '../../collection';
import * as request from '../../request';
import { DAVNamespaceShort } from '../../consts';

vi.mock('../../request');

const mockedDavRequest = request.davRequest as vi.MockedFunction<typeof request.davRequest>;
const mockedPropfind = request.propfind as vi.MockedFunction<typeof request.propfind>;

describe('collectionQuery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should throw error when davRequest returns a 504 error', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: 'http://example.com/cal/',
        ok: false,
        status: 504,
        statusText: 'Gateway Time-out',
        raw: '<html>Gateway Time-out</html>',
      },
    ]);

    await expect(
      collectionQuery({
        url: 'http://example.com/cal/',
        body: {},
      }),
    ).rejects.toThrow('Collection query failed: 504 Gateway Time-out');
  });

  it('should throw error when davRequest returns a 504 error and empty raw', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: 'http://example.com/cal/',
        ok: false,
        status: 504,
        statusText: 'Gateway Time-out',
        raw: '',
      },
    ]);

    await expect(
      collectionQuery({
        url: 'http://example.com/cal/',
        body: {},
      }),
    ).rejects.toThrow('Collection query failed: 504 Gateway Time-out');
  });

  it('should throw error when davRequest returns a 401 error', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: 'http://example.com/cal/',
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        raw: 'Unauthorized',
      },
    ]);

    await expect(
      collectionQuery({
        url: 'http://example.com/cal/',
        body: {},
      }),
    ).rejects.toThrow('Collection query failed: 401 Unauthorized');
  });

  it('should return empty array when queryResults.length === 1, !queryResults[0].raw and status is 200', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: 'http://example.com/cal/',
        ok: true,
        status: 200,
        statusText: 'OK',
      },
    ]);

    const result = await collectionQuery({
      url: 'http://example.com/cal/',
      body: {},
    });

    expect(result).toEqual([]);
  });

  it('should NOT return empty array when status is >= 400 even if !raw', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: 'http://example.com/cal/',
        ok: true, // Suppose ok is true but status is 400 (unlikely but testing the logic)
        status: 400,
        statusText: 'Bad Request',
      },
    ]);

    await expect(
      collectionQuery({
        url: 'http://example.com/cal/',
        body: {},
      }),
    ).rejects.toThrow('Collection query failed: 400 Bad Request');
  });

  it('should return results for successful multi-status response', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: 'http://example.com/cal/event1.ics',
        ok: true,
        status: 200,
        statusText: 'OK',
        raw: '<xml/>',
        props: { getetag: '"123"' },
      },
      {
        href: 'http://example.com/cal/event2.ics',
        ok: true,
        status: 200,
        statusText: 'OK',
        raw: '<xml/>',
        props: { getetag: '"456"' },
      },
    ]);

    const result = await collectionQuery({
      url: 'http://example.com/cal/',
      body: {},
    });

    expect(result).toHaveLength(2);
    expect(result[0].props?.getetag).toBe('"123"');
    expect(result[1].props?.getetag).toBe('"456"');
  });

  it('should treat a lone parsed 207 404 with no props as an empty query', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: '/dav/cal/user%40host/default/',
        ok: false,
        status: 404,
        statusText: 'Not Found',
        responsedescription: 'No resources found',
        props: {},
        raw: { multistatus: { response: { href: '/dav/cal/user%40host/default/' } } },
      },
    ]);

    const result = await collectionQuery({
      url: 'http://example.com/dav/cal/user%40host/default/',
      body: { 'calendar-query': {} },
      defaultNamespace: DAVNamespaceShort.CALDAV,
    });

    expect(result).toEqual([]);
  });

  it('should still throw on HTTP 404 where raw is a string', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: 'http://example.com/cal/',
        ok: false,
        status: 404,
        statusText: 'Not Found',
        raw: 'Not Found',
      },
    ]);

    await expect(
      collectionQuery({
        url: 'http://example.com/cal/',
        body: {},
      }),
    ).rejects.toThrow('Collection query failed: 404 Not Found');
  });

  it('should still throw when a 207 mixes 200 and object-level 404', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: '/cal/event.ics',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getetag: '"abc"' },
        raw: { multistatus: {} },
      },
      {
        href: '/cal/missing.ics',
        ok: false,
        status: 404,
        statusText: 'Not Found',
        props: {},
        raw: { multistatus: {} },
      },
    ]);

    await expect(
      collectionQuery({
        url: 'http://example.com/cal/',
        body: {},
      }),
    ).rejects.toThrow('Collection query failed: 404 Not Found');
  });
});

describe('makeCollection', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should call davRequest with MKCOL method and props', async () => {
    mockedDavRequest.mockResolvedValue([
      { href: 'http://example.com/col/', ok: true, status: 201, statusText: 'Created' },
    ]);

    const result = await makeCollection({
      url: 'http://example.com/col/',
      props: { 'd:displayname': 'New Collection' },
    });

    expect(mockedDavRequest).toHaveBeenCalledTimes(1);
    expect(mockedDavRequest.mock.calls[0][0].init.method).toBe('MKCOL');
    const body = mockedDavRequest.mock.calls[0][0].init.body as any;
    expect(body.mkcol.set.prop).toEqual({ 'd:displayname': 'New Collection' });
    expect(body.mkcol._attributes).toHaveProperty('xmlns:d', 'DAV:');
    expect(result).toHaveLength(1);
  });

  it('should call davRequest with MKCOL method without body when no props', async () => {
    mockedDavRequest.mockResolvedValue([
      { href: 'http://example.com/col/', ok: true, status: 201, statusText: 'Created' },
    ]);

    await makeCollection({ url: 'http://example.com/col/' });

    const body = mockedDavRequest.mock.calls[0][0].init.body;
    expect(body).toBeUndefined();
  });
});

describe('supportedReportSet', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should return report names from propfind response', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: '/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: {
          supportedReportSet: {
            supportedReport: [
              { report: { syncCollection: {} } },
              { report: { calendarMultiget: {} } },
            ],
          },
        },
      },
    ]);

    const result = await supportedReportSet({
      collection: { url: 'http://example.com/col/' },
    });

    expect(result).toEqual(['syncCollection', 'calendarMultiget']);
  });

  it('should return empty array when no supported reports', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: '/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: {},
      },
    ]);

    const result = await supportedReportSet({
      collection: { url: 'http://example.com/col/' },
    });

    expect(result).toEqual([]);
  });

  // Regression: xml-js compact output collapses a single `<supported-report>`
  // element into a plain object (not a one-element array). Before this fix,
  // `.map` would crash with "map is not a function" against a valid 207
  // response from servers that advertise exactly one report.
  it('should handle a single supported-report parsed as an object', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: '/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: {
          supportedReportSet: {
            supportedReport: { report: { syncCollection: {} } },
          },
        },
      },
    ]);

    const result = await supportedReportSet({
      collection: { url: 'http://example.com/col/' },
    });

    expect(result).toEqual(['syncCollection']);
  });

  it('should skip malformed supported-report entries without a report key', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: '/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: {
          supportedReportSet: {
            // Some servers return entries where `report` is missing or empty.
            supportedReport: [{ report: { syncCollection: {} } }, { report: {} }, {}],
          },
        },
      },
    ]);

    const result = await supportedReportSet({
      collection: { url: 'http://example.com/col/' },
    });

    expect(result).toEqual(['syncCollection']);
  });
});

describe('isCollectionDirty', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should return isDirty=true when ctag differs', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'new-ctag' },
      },
    ]);

    const result = await isCollectionDirty({
      collection: { url: 'http://example.com/col/', ctag: 'old-ctag' },
    });

    expect(result.isDirty).toBe(true);
    expect(result.newCtag).toBe('new-ctag');
  });

  it('should return isDirty=false when ctag matches', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'same-ctag' },
      },
    ]);

    const result = await isCollectionDirty({
      collection: { url: 'http://example.com/col/', ctag: 'same-ctag' },
    });

    expect(result.isDirty).toBe(false);
  });

  it('should treat a missing remote ctag as dirty', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: {},
      },
    ]);

    const result = await isCollectionDirty({
      collection: { url: 'http://example.com/col/' },
    });

    expect(result.isDirty).toBe(true);
    expect(result.newCtag).toBeUndefined();
  });

  it('should reject a matching error response', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
      },
    ]);

    await expect(
      isCollectionDirty({ collection: { url: 'http://example.com/col/' } }),
    ).rejects.toThrow('Collection status check failed: 401 Unauthorized');
  });

  it('should accept a lone Depth: 0 response with a canonicalized or mismatched href', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/canonical-col/',
        ok: true,
        status: 207,
        statusText: 'Multi-Status',
        props: { getctag: 'new-ctag' },
      },
    ]);

    const result = await isCollectionDirty({
      collection: { url: 'http://example.com/alias-col/', ctag: 'old-ctag' },
    });

    expect(result).toEqual({ isDirty: true, newCtag: 'new-ctag' });
  });

  it('should reject a non-multistatus 200 response', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        raw: '<html>login</html>',
      },
    ]);

    await expect(
      isCollectionDirty({ collection: { url: 'http://example.com/col/' } }),
    ).rejects.toThrow('Collection status check failed: expected a DAV multistatus response');
  });

  it('should report HTTP error even when error response href does not match collection URL', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: '',
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        raw: 'Unauthorized',
      },
    ]);

    await expect(
      isCollectionDirty({ collection: { url: 'http://example.com/col/' } }),
    ).rejects.toThrow('Collection status check failed: 401 Unauthorized');
  });

  it('should throw when collection does not exist on server', async () => {
    mockedPropfind.mockResolvedValue([
      {
        ok: true,
        status: 207,
        statusText: 'Multi-Status',
        raw: { multistatus: {} },
      },
    ]);

    await expect(
      isCollectionDirty({
        collection: { url: 'http://example.com/missing/' },
      }),
    ).rejects.toThrow('Collection does not exist on server');

    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/other-a/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'ctag-a' },
      },
      {
        href: 'http://example.com/other-b/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'ctag-b' },
      },
    ]);

    await expect(
      isCollectionDirty({
        collection: { url: 'http://example.com/missing/' },
      }),
    ).rejects.toThrow('Collection does not exist on server');
  });
});

describe('syncCollection', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should call davRequest with REPORT method and sync-collection body', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: '/col/item.ics',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getetag: '"1"' },
      },
    ]);

    const result = await syncCollection({
      url: 'http://example.com/col/',
      props: { 'd:getetag': {} },
      syncLevel: 1,
      syncToken: 'token-123',
    });

    expect(mockedDavRequest).toHaveBeenCalledTimes(1);
    const body = mockedDavRequest.mock.calls[0][0].init.body as any;
    expect(body['sync-collection']['sync-token']).toBe('token-123');
    expect(body['sync-collection']['sync-level']).toBe(1);
    expect(result).toHaveLength(1);
  });
});

describe('smartCollectionSync', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should throw when account is not provided', async () => {
    await expect(
      smartCollectionSync({
        collection: { url: 'http://example.com/col/' },
      } as any),
    ).rejects.toThrow('no account for smartCollectionSync');
  });

  it('should throw when account is missing required fields', async () => {
    await expect(
      smartCollectionSync({
        collection: { url: 'http://example.com/col/' },
        account: { serverUrl: 'https://example.com/' },
      } as any),
    ).rejects.toThrow('account must have accountType,homeUrl before smartCollectionSync');
  });

  it('should use webdav method when collection reports include syncCollection', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: '/col/item.ics',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getetag: '"new-etag"', calendarData: 'ical-data' },
        raw: { multistatus: { syncToken: 'new-token' } },
      },
    ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: ['syncCollection'],
        syncToken: 'old-token',
        objects: [],
        objectMultiGet: vi.fn().mockResolvedValue([
          {
            href: '/col/item.ics',
            ok: true,
            status: 200,
            statusText: 'OK',
            props: { getetag: '"new-etag"', calendarData: 'ical-data' },
          },
        ]),
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
      detailedResult: true,
    });

    expect(result.objects.created).toHaveLength(1);
    expect(result.objects.deleted).toHaveLength(0);
    expect(result.syncToken).toBe('new-token');
  });

  // Regression: the basic/ctag fallback used to call `collection.fetchObjects`
  // with only `{ collection, headers, fetchOptions }`, silently dropping any
  // `fetch` override supplied by the caller. That broke custom transports
  // (Electron, KaiOS, Workers) in fallback sync mode.
  it('should forward the fetch override to collection.fetchObjects in basic mode', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'new-ctag' },
      },
    ]);

    const customFetch = vi.fn();
    const mockFetchObjects = vi.fn().mockResolvedValue([]);

    await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: [],
        ctag: 'old-ctag',
        objects: [],
        fetchObjects: mockFetchObjects,
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
      fetch: customFetch as any,
      detailedResult: true,
    });

    expect(mockFetchObjects).toHaveBeenCalledTimes(1);
    expect(mockFetchObjects.mock.calls[0][0].fetch).toBe(customFetch);
  });

  it('should use basic method when collection reports do not include syncCollection', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'new-ctag' },
      },
    ]);

    const mockFetchObjects = vi
      .fn()
      .mockResolvedValue([
        { url: 'http://example.com/col/item.ics', etag: '"1"', data: 'ical-data' },
      ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: [],
        ctag: 'old-ctag',
        objects: [],
        fetchObjects: mockFetchObjects,
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
      detailedResult: true,
    });

    expect(result.objects.created).toHaveLength(1);
    expect(result.ctag).toBe('new-ctag');
  });

  it('should detect deleted objects in webdav mode (404 status)', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: '/col/deleted.ics',
        ok: false,
        status: 404,
        statusText: 'Not Found',
      },
    ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: ['syncCollection'],
        syncToken: 'token',
        objects: [{ url: 'http://example.com/col/deleted.ics', etag: '"old"' }],
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
      detailedResult: true,
    });

    expect(result.objects.deleted).toHaveLength(1);
    expect(result.objects.deleted[0].url).toContain('deleted.ics');
  });

  it('should detect updated objects in basic mode', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'new-ctag' },
      },
    ]);

    const mockFetchObjects = vi
      .fn()
      .mockResolvedValue([
        { url: 'http://example.com/col/item.ics', etag: '"new-etag"', data: 'updated' },
      ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: [],
        ctag: 'old-ctag',
        objects: [{ url: 'http://example.com/col/item.ics', etag: '"old-etag"' }],
        fetchObjects: mockFetchObjects,
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
      detailedResult: true,
    });

    expect(result.objects.updated).toHaveLength(1);
    expect(result.objects.updated[0].etag).toBe('"new-etag"');
  });

  it('should return unchanged collection when basic method finds isDirty=false', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'same-ctag' },
      },
    ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: [],
        ctag: 'same-ctag',
        objects: [{ url: 'http://example.com/col/item.ics', etag: '"1"' }],
        fetchObjects: vi.fn().mockResolvedValue([]),
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
      detailedResult: true,
    });

    expect(result.objects.created).toHaveLength(0);
    expect(result.objects.updated).toHaveLength(0);
    expect(result.objects.deleted).toHaveLength(0);
  });

  it('should return merged objects when detailedResult is false', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'new-ctag' },
      },
    ]);

    const mockFetchObjects = vi.fn().mockResolvedValue([
      { url: 'http://example.com/col/item1.ics', etag: '"1"', data: 'data1' },
      { url: 'http://example.com/col/item2.ics', etag: '"2"', data: 'data2' },
    ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: [],
        ctag: 'old-ctag',
        objects: [],
        fetchObjects: mockFetchObjects,
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
      detailedResult: false,
    });

    expect(Array.isArray(result.objects)).toBe(true);
    expect(result.objects).toHaveLength(2);
  });

  it('should use carddav data fields in webdav mode', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: '/col/card.vcf',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getetag: '"v1"', addressData: { _cdata: 'BEGIN:VCARD\nEND:VCARD' } },
        raw: { multistatus: { syncToken: 'new-token' } },
      },
    ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: ['syncCollection'],
        syncToken: 'old-token',
        objects: [],
        objectMultiGet: vi.fn().mockResolvedValue([
          {
            href: '/col/card.vcf',
            ok: true,
            status: 200,
            statusText: 'OK',
            props: { getetag: '"v1"', addressData: { _cdata: 'BEGIN:VCARD\nEND:VCARD' } },
          },
        ]),
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'carddav',
        homeUrl: 'https://example.com/col/',
      },
      detailedResult: true,
    });

    expect(result.objects.created).toHaveLength(1);
    expect(result.objects.created[0].data).toBe('BEGIN:VCARD\nEND:VCARD');
  });

  it('should return detailed result from smartCollectionSyncDetailed', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'same-ctag' },
      },
    ]);

    const result = await smartCollectionSyncDetailed({
      collection: {
        url: 'http://example.com/col/',
        reports: [],
        ctag: 'same-ctag',
        objects: [],
        fetchObjects: vi.fn().mockResolvedValue([]),
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
    });

    expect(result.objects.created).toHaveLength(0);
    expect(result.objects.updated).toHaveLength(0);
    expect(result.objects.deleted).toHaveLength(0);
  });

  it('should use webdav mode with detailedResult=false (returns merged objects)', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: '/col/item.ics',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getetag: '"e1"', calendarData: 'data' },
        raw: { multistatus: { syncToken: 'token2' } },
      },
    ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: ['syncCollection'],
        syncToken: 'token1',
        objects: [],
        objectMultiGet: vi.fn().mockResolvedValue([
          {
            href: '/col/item.ics',
            ok: true,
            status: 200,
            statusText: 'OK',
            props: { getetag: '"e1"', calendarData: 'data' },
          },
        ]),
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
      detailedResult: false,
    });

    expect(Array.isArray(result.objects)).toBe(true);
  });

  it('should retain objects omitted from an incremental webdav response', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: '/col/changed.ics',
        ok: true,
        status: 200,
        statusText: 'OK',
      },
    ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: ['syncCollection'],
        syncToken: 'token1',
        objects: [
          { url: 'http://example.com/col/unchanged.ics', etag: '"same"' },
          { url: 'http://example.com/col/changed.ics', etag: '"old"' },
        ],
        objectMultiGet: vi.fn().mockResolvedValue([
          {
            href: '/col/changed.ics',
            ok: true,
            status: 200,
            statusText: 'OK',
            props: { getetag: '"new"', calendarData: 'new-data' },
          },
        ]),
      },
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
    });

    expect(result.objects?.map((object) => object.url)).toEqual([
      'http://example.com/col/unchanged.ics',
      'http://example.com/col/changed.ics',
    ]);
    expect(result.objects?.[1].etag).toBe('"new"');
  });

  const syncTokenOf = (call: number) =>
    mockedDavRequest.mock.calls[call][0].init.body['sync-collection']['sync-token'];

  it('should resync from an empty token when the server rejects the sync token', async () => {
    mockedDavRequest
      .mockResolvedValueOnce([
        {
          href: 'http://example.com/col/',
          ok: false,
          status: 403,
          statusText: 'Forbidden',
          raw: '<?xml version="1.0"?><d:error xmlns:d="DAV:"><d:valid-sync-token/></d:error>',
        },
      ])
      .mockResolvedValueOnce([
        {
          href: '/col/kept.ics',
          ok: true,
          status: 200,
          statusText: 'OK',
          raw: { multistatus: { syncToken: 'fresh-token' } },
        },
      ]);

    const result = await smartCollectionSyncDetailed({
      collection: {
        url: 'http://example.com/col/',
        reports: ['syncCollection'],
        syncToken: 'expired-token',
        objects: [
          { url: 'http://example.com/col/kept.ics', etag: '"same"' },
          { url: 'http://example.com/col/removed.ics', etag: '"gone"' },
        ],
        objectMultiGet: vi.fn().mockResolvedValue([
          {
            href: '/col/kept.ics',
            ok: true,
            status: 200,
            statusText: 'OK',
            props: { getetag: '"same"', calendarData: 'data' },
          },
        ]),
      },
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
    });

    expect(mockedDavRequest).toHaveBeenCalledTimes(2);
    expect(syncTokenOf(0)).toBe('expired-token');
    expect(syncTokenOf(1)).toBeUndefined();
    expect(result.syncToken).toBe('fresh-token');
    expect(result.objects.created).toEqual([]);
    expect(result.objects.updated).toEqual([]);
    expect(result.objects.deleted.map((object) => object.url)).toEqual([
      'http://example.com/col/removed.ics',
    ]);
  });

  it('should not retry a sync rejected for another reason', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: false,
        status: 403,
        statusText: 'Forbidden',
        raw: '<?xml version="1.0"?><d:error xmlns:d="DAV:"><d:need-privileges/></d:error>',
      },
    ]);

    await expect(
      smartCollectionSync({
        collection: {
          url: 'http://example.com/col/',
          reports: ['syncCollection'],
          syncToken: 'token1',
          objects: [],
        },
        account: {
          serverUrl: 'https://example.com/',
          accountType: 'caldav',
          homeUrl: 'https://example.com/col/',
        },
      }),
    ).rejects.toThrow('Collection sync failed: 403 Forbidden');
    expect(mockedDavRequest).toHaveBeenCalledTimes(1);
  });

  it('should treat local objects missing from an initial webdav sync as deleted', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 207,
        statusText: 'Multi-Status',
        raw: { multistatus: { syncToken: 'first-token' } },
      },
    ]);

    const result = await smartCollectionSyncDetailed({
      collection: {
        url: 'http://example.com/col/',
        reports: ['syncCollection'],
        objects: [{ url: 'http://example.com/col/stale.ics', etag: '"stale"' }],
      },
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
    });

    expect(syncTokenOf(0)).toBeUndefined();
    expect(result.syncToken).toBe('first-token');
    expect(result.objects.deleted.map((object) => object.url)).toEqual([
      'http://example.com/col/stale.ics',
    ]);
  });

  it('should detect deleted objects in basic mode', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'new-ctag' },
      },
    ]);

    const mockFetchObjects = vi.fn().mockResolvedValue([]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: [],
        ctag: 'old-ctag',
        objects: [{ url: 'http://example.com/col/item.ics', etag: '"1"' }],
        fetchObjects: mockFetchObjects,
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
      detailedResult: true,
    });

    expect(result.objects.deleted).toHaveLength(1);
    expect(result.objects.created).toHaveLength(0);
  });

  it('should fall back to basic when reports is undefined', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'same-ctag' },
      },
    ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        ctag: 'same-ctag',
        objects: [],
        fetchObjects: vi.fn().mockResolvedValue([]),
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
      detailedResult: false,
    });

    // unchanged collection returned when not dirty
    expect(result.url).toBe('http://example.com/col/');
  });

  it('should use explicit method override', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'same-ctag' },
      },
    ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: ['syncCollection'],
        ctag: 'same-ctag',
        objects: [],
        fetchObjects: vi.fn().mockResolvedValue([]),
      } as any,
      method: 'basic',
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
      detailedResult: false,
    });

    expect(result.url).toBe('http://example.com/col/');
  });

  it('should handle webdav with no changedObjectUrls (only deletions)', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: '/col/old.ics',
        ok: false,
        status: 404,
        statusText: 'Not Found',
        raw: { multistatus: { syncToken: 'token3' } },
      },
    ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: ['syncCollection'],
        syncToken: 'token2',
        objects: [{ url: 'http://example.com/col/old.ics', etag: '"e1"' }],
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
      detailedResult: true,
    });

    expect(result.objects.deleted).toHaveLength(1);
    expect(result.objects.created).toHaveLength(0);
  });

  it('should identify updated objects in webdav mode', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: '/col/item.ics',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getetag: '"new-etag"', calendarData: 'updated-data' },
        raw: { multistatus: { syncToken: 'token2' } },
      },
    ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: ['syncCollection'],
        syncToken: 'token1',
        objects: [{ url: 'http://example.com/col/item.ics', etag: '"old-etag"' }],
        objectMultiGet: vi.fn().mockResolvedValue([
          {
            href: '/col/item.ics',
            ok: true,
            status: 200,
            statusText: 'OK',
            props: { getetag: '"new-etag"', calendarData: 'updated-data' },
          },
        ]),
      } as any,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
      detailedResult: true,
    });

    expect(result.objects.updated).toHaveLength(1);
    expect(result.objects.updated[0].etag).toBe('"new-etag"');
    expect(result.objects.created).toHaveLength(0);
  });

  it('should reject webdav changes when objectMultiGet is missing', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: '/col/item.ics',
        ok: true,
        status: 200,
        statusText: 'OK',
      },
    ]);

    await expect(
      smartCollectionSync({
        collection: {
          url: 'http://example.com/col/',
          reports: ['syncCollection'],
        },
        account: {
          serverUrl: 'https://example.com/',
          accountType: 'caldav',
          homeUrl: 'https://example.com/col/',
        },
      }),
    ).rejects.toThrow('collection.objectMultiGet is required for webdav sync changes');
  });

  it('should reject a dirty basic sync when fetchObjects is missing', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'new-ctag' },
      },
    ]);

    await expect(
      smartCollectionSync({
        collection: {
          url: 'http://example.com/col/',
          ctag: 'old-ctag',
        },
        method: 'basic',
        account: {
          serverUrl: 'https://example.com/',
          accountType: 'caldav',
          homeUrl: 'https://example.com/col/',
        },
      }),
    ).rejects.toThrow('collection.fetchObjects is required for basic sync changes');
  });

  it('should treat sibling object URLs as distinct resources', async () => {
    mockedPropfind.mockResolvedValue([
      {
        href: 'http://example.com/col/',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getctag: 'new-ctag' },
      },
    ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        ctag: 'old-ctag',
        objects: [{ url: 'http://example.com/col/event.ics', etag: '"same"' }],
        fetchObjects: vi
          .fn()
          .mockResolvedValue([{ url: 'http://example.com/col/event.ics-copy', etag: '"same"' }]),
      },
      method: 'basic',
      detailedResult: true,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
    });

    expect(result.objects.created.map((object) => object.url)).toEqual([
      'http://example.com/col/event.ics-copy',
    ]);
    expect(result.objects.deleted.map((object) => object.url)).toEqual([
      'http://example.com/col/event.ics',
    ]);
  });

  it('should recognize object extensions before a query string', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: '/col/item.ics?revision=1',
        ok: true,
        status: 200,
        statusText: 'OK',
      },
    ]);
    const objectMultiGet = vi.fn().mockResolvedValue([
      {
        href: '/col/item.ics?revision=1',
        ok: true,
        status: 200,
        statusText: 'OK',
        props: { getetag: '"etag"', calendarData: 'calendar-data' },
      },
    ]);

    const result = await smartCollectionSync({
      collection: {
        url: 'http://example.com/col/',
        reports: ['syncCollection'],
        objectMultiGet,
      },
      detailedResult: true,
      account: {
        serverUrl: 'https://example.com/',
        accountType: 'caldav',
        homeUrl: 'https://example.com/col/',
      },
    });

    expect(objectMultiGet).toHaveBeenCalledOnce();
    expect(result.objects.created[0].url).toBe('http://example.com/col/item.ics?revision=1');
  });
});

describe('smartCollectionSync failures', () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    [401, 'http://example.com/col/'],
    [403, 'http://example.com/col/'],
    [404, 'http://example.com/col/'],
    [500, '/col/event.ics'],
    [507, '/col/'],
  ])(
    'should reject status %s at %s instead of returning a successful sync',
    async (status, href) => {
      mockedDavRequest.mockResolvedValue([{ href, status, statusText: 'Failure', ok: false }]);
      const objectMultiGet = vi.fn();
      await expect(
        smartCollectionSync({
          collection: {
            url: 'http://example.com/col/',
            reports: ['syncCollection'],
            objectMultiGet,
          },
          account: {
            serverUrl: 'http://example.com/',
            homeUrl: 'http://example.com/',
            accountType: 'caldav',
          },
        }),
      ).rejects.toThrow(`Collection sync failed: ${status}`);
      expect(objectMultiGet).not.toHaveBeenCalled();
    },
  );

  it('should reject failed custom multi-get responses before advancing the token', async () => {
    mockedDavRequest.mockResolvedValue([
      {
        href: '/col/event.ics',
        status: 200,
        statusText: 'OK',
        ok: true,
        raw: { multistatus: { syncToken: 'new-token' } },
      },
    ]);
    await expect(
      smartCollectionSync({
        collection: {
          url: 'http://example.com/col/',
          reports: ['syncCollection'],
          syncToken: 'old-token',
          objectMultiGet: vi.fn().mockResolvedValue([
            {
              href: '/col/event.ics',
              status: 500,
              statusText: 'Failure',
              ok: false,
            },
          ]),
        },
        account: {
          serverUrl: 'http://example.com/',
          homeUrl: 'http://example.com/',
          accountType: 'caldav',
        },
      }),
    ).rejects.toThrow('Collection sync multi-get failed: 500');
  });
});
