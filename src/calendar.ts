/* eslint-disable no-underscore-dangle */
import getLogger from 'debug';
import { ElementCompact } from 'xml-js';

import { collectionQuery, smartCollectionSync, supportedReportSet } from './collection';
import { DAVNamespace, DAVNamespaceShort, ICALObjects } from './consts';
import { createObject, davRequest, deleteObject, propfind, updateObject } from './request';
import { DAVDepth, DAVResponse } from './types/DAVTypes';
import {
  SyncCalendars,
  SyncCalendarsDetailed,
  SyncCalendarsDetailedResult,
} from './types/functionsOverloads';
import { DAVAccount, DAVCalendar, DAVCalendarObject } from './types/models';
import {
  cleanupFalsy,
  excludeHeaders,
  getDAVAttribute,
  ensureTrailingSlash,
} from './util/requestHelpers';
import { getObjectUrl } from './util/objectUrl';
import { getDAVUrlKey } from './util/syncHelpers';
import {
  assertDAVDiscovery,
  assertDAVObjectResponses,
  findDepthZeroResponse,
  getDAVText,
} from './util/responseHelpers';
import { findMissingFieldNames, hasFields, hasOwn } from './util/typeHelpers';

const debug = getLogger('tsdav:calendar');

const ISO_8601 = /^\d{4}(-\d\d(-\d\d(T\d\d:\d\d(:\d\d)?(\.\d+)?(([+-]\d\d:\d\d)|Z)?)?)?)?$/i;
const ISO_8601_FULL = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(([+-]\d\d:\d\d)|Z)?$/i;

/**
 * Validate a time-range input: both endpoints must be ISO-8601 shaped AND
 * parse to a real Date (so values like `0000-13-99` get rejected).
 */
const validateTimeRange = (timeRange: { start: string; end: string }): void => {
  const { start, end } = timeRange;
  const formatValid =
    (ISO_8601.test(start) && ISO_8601.test(end)) ||
    (ISO_8601_FULL.test(start) && ISO_8601_FULL.test(end));
  if (!formatValid) {
    throw new Error('invalid timeRange format, not in ISO8601');
  }
  if (Number.isNaN(new Date(start).getTime()) || Number.isNaN(new Date(end).getTime())) {
    throw new Error('invalid timeRange: start or end is not a valid date');
  }
  if (new Date(start).getTime() >= new Date(end).getTime()) {
    throw new Error('invalid timeRange: start must be before end');
  }
};

const extractComponentNames = (compSet: unknown): string[] => {
  let names: (string | undefined)[] = [];
  if (Array.isArray(compSet)) {
    names = compSet.map((sc: any) => sc?._attributes?.name);
  } else if (compSet && typeof compSet === 'object') {
    names = [(compSet as any)._attributes?.name];
  }
  return names.filter((n): n is string => typeof n === 'string' && n.length > 0);
};

export const fetchCalendarUserAddresses = async (params: {
  account: DAVAccount;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<string[]> => {
  const { account, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
  const requiredFields: Array<'principalUrl' | 'rootUrl'> = ['principalUrl', 'rootUrl'];
  if (!hasFields(account, requiredFields)) {
    throw new Error(
      `account must have ${findMissingFieldNames(account, requiredFields)} before fetchUserAddresses`,
    );
  }

  debug(`Fetch user addresses from ${account.principalUrl}`);
  const responses = await propfind({
    url: account.principalUrl,
    props: { [`${DAVNamespaceShort.CALDAV}:calendar-user-address-set`]: {} },
    depth: '0',
    headers: excludeHeaders(headers, headersToExclude),
    headersToExclude,
    fetchOptions,
    fetch: fetchOverride,
  });

  const matched = findDepthZeroResponse(responses, account.principalUrl);
  if (!matched || !matched.ok || (matched.raw != null && !matched.raw.multistatus)) {
    throw new Error('cannot find calendarUserAddresses');
  }

  const rawHrefs = matched?.props?.calendarUserAddressSet?.href;
  let hrefArray: unknown[] = [];
  if (Array.isArray(rawHrefs)) {
    hrefArray = rawHrefs;
  } else if (rawHrefs) {
    hrefArray = [rawHrefs];
  }
  const addresses: string[] = hrefArray
    .map((h) => getDAVText(h)?.trim())
    .filter((h): h is string => typeof h === 'string' && h.length > 0);

  debug(`Fetched calendar user addresses ${addresses}`);
  return addresses;
};

export const calendarQuery = async (params: {
  url: string;
  props: ElementCompact;
  filters?: ElementCompact;
  timezone?: string;
  depth?: DAVDepth;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<DAVResponse[]> => {
  const {
    url,
    props,
    filters,
    timezone,
    depth,
    headers,
    headersToExclude,
    fetchOptions = {},
    fetch: fetchOverride,
  } = params;
  return collectionQuery({
    url,
    body: {
      'calendar-query': cleanupFalsy({
        _attributes: getDAVAttribute([
          DAVNamespace.CALDAV,
          DAVNamespace.CALENDAR_SERVER,
          DAVNamespace.CALDAV_APPLE,
          DAVNamespace.DAV,
        ]),
        [`${DAVNamespaceShort.DAV}:prop`]: props,
        filter: filters,
        timezone,
      }),
    },
    defaultNamespace: DAVNamespaceShort.CALDAV,
    depth,
    headers: excludeHeaders(headers, headersToExclude),
    headersToExclude,
    fetchOptions,
    fetch: fetchOverride,
  });
};

export const calendarMultiGet = async (params: {
  url: string;
  props: ElementCompact;
  objectUrls?: string[];
  timezone?: string;
  depth: DAVDepth;
  filters?: ElementCompact;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<DAVResponse[]> => {
  const {
    url,
    props,
    objectUrls,
    filters,
    timezone,
    depth,
    headers,
    headersToExclude,
    fetchOptions = {},
    fetch: fetchOverride,
  } = params;
  return collectionQuery({
    url,
    body: {
      'calendar-multiget': cleanupFalsy({
        _attributes: getDAVAttribute([DAVNamespace.DAV, DAVNamespace.CALDAV]),
        [`${DAVNamespaceShort.DAV}:prop`]: props,
        [`${DAVNamespaceShort.DAV}:href`]: objectUrls,
        filter: filters,
        timezone,
      }),
    },
    defaultNamespace: DAVNamespaceShort.CALDAV,
    depth,
    headers: excludeHeaders(headers, headersToExclude),
    headersToExclude,
    fetchOptions,
    fetch: fetchOverride,
  });
};

export const makeCalendar = async (params: {
  url: string;
  props: ElementCompact;
  depth?: DAVDepth;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<DAVResponse[]> => {
  const {
    url,
    props,
    depth,
    headers,
    headersToExclude,
    fetchOptions = {},
    fetch: fetchOverride,
  } = params;
  return davRequest({
    url,
    init: {
      method: 'MKCALENDAR',
      headers: excludeHeaders(cleanupFalsy({ depth, ...headers }), headersToExclude),
      namespace: DAVNamespaceShort.DAV,
      body: {
        [`${DAVNamespaceShort.CALDAV}:mkcalendar`]: {
          _attributes: getDAVAttribute([
            DAVNamespace.DAV,
            DAVNamespace.CALDAV,
            DAVNamespace.CALDAV_APPLE,
          ]),
          set: {
            prop: props,
          },
        },
      },
    },
    headersToExclude,
    fetchOptions,
    fetch: fetchOverride,
  });
};

export const fetchCalendars = async (params?: {
  account?: DAVAccount;
  props?: ElementCompact;
  projectedProps?: Record<string, boolean>;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<DAVCalendar[]> => {
  const {
    headers,
    account,
    props: customProps,
    projectedProps,
    headersToExclude,
    fetchOptions = {},
    fetch: fetchOverride,
  } = params ?? {};
  const requiredFields: Array<'homeUrl' | 'rootUrl'> = ['homeUrl', 'rootUrl'];
  if (!account || !hasFields(account, requiredFields)) {
    if (!account) {
      throw new Error('no account for fetchCalendars');
    }
    throw new Error(
      `account must have ${findMissingFieldNames(account, requiredFields)} before fetchCalendars`,
    );
  }

  const res = await propfind({
    url: account.homeUrl,
    props: {
      ...(customProps ?? {
        [`${DAVNamespaceShort.CALDAV}:calendar-description`]: {},
        [`${DAVNamespaceShort.CALDAV}:calendar-timezone`]: {},
        [`${DAVNamespaceShort.DAV}:displayname`]: {},
        [`${DAVNamespaceShort.CALDAV_APPLE}:calendar-color`]: {},
        [`${DAVNamespaceShort.CALENDAR_SERVER}:getctag`]: {},
        [`${DAVNamespaceShort.DAV}:resourcetype`]: {},
        [`${DAVNamespaceShort.CALDAV}:supported-calendar-component-set`]: {},
        [`${DAVNamespaceShort.DAV}:sync-token`]: {},
      }),
      [`${DAVNamespaceShort.DAV}:resourcetype`]: {},
      [`${DAVNamespaceShort.CALDAV}:supported-calendar-component-set`]: {},
    },
    depth: '1',
    headers: excludeHeaders(headers, headersToExclude),
    headersToExclude,
    fetchOptions,
    fetch: fetchOverride,
  });

  assertDAVDiscovery(res, 'Calendar discovery failed');

  return Promise.all(
    res
      .filter((r) => Object.keys(r.props?.resourcetype ?? {}).includes('calendar'))
      .filter((rc) => {
        // Filter out non-iCal calendars when components are declared. Some servers
        // (e.g. Purelymail) omit `supported-calendar-component-set` despite RFC 4791
        // § 5.2.3 requiring it. When no usable component names come back, fall back to
        // accepting the calendar — the previous filter already established it's a
        // `<calendar/>` resourcetype, so we have independent evidence it's a calendar.
        const components = extractComponentNames(rc.props?.supportedCalendarComponentSet?.comp);
        return (
          components.length === 0 ||
          components.some((c) => Object.values(ICALObjects).includes(c as ICALObjects))
        );
      })
      .map((rs) => {
        // debug(`Found calendar ${rs.props?.displayname}`);
        const compSet = rs.props?.supportedCalendarComponentSet?.comp;
        const projectedEntries = Object.entries(rs.props ?? {}).filter(
          ([key]) => projectedProps?.[key],
        );
        return {
          description: getDAVText(rs.props?.calendarDescription) ?? '',
          timezone: getDAVText(rs.props?.calendarTimezone) ?? '',
          url: new URL(rs.href ?? '', ensureTrailingSlash(account.homeUrl ?? '')).href,
          ctag: getDAVText(rs.props?.getctag),
          calendarColor: getDAVText(rs.props?.calendarColor),
          displayName: getDAVText(rs.props?.displayname),
          components: extractComponentNames(compSet),
          resourcetype: Object.keys(rs.props?.resourcetype ?? {}).filter(
            (key) => !key.startsWith('_'),
          ),
          syncToken: getDAVText(rs.props?.syncToken),
          ...(projectedProps && projectedEntries.length > 0
            ? { projectedProps: Object.fromEntries(projectedEntries) }
            : {}),
        };
      })
      .map(async (cal) => ({
        ...cal,
        reports: await supportedReportSet({
          collection: cal,
          headers: excludeHeaders(headers, headersToExclude),
          headersToExclude,
          fetchOptions,
          fetch: fetchOverride,
        }),
      })),
  );
};

export const fetchCalendarObjects = async (params: {
  calendar: DAVCalendar;
  objectUrls?: string[];
  filters?: ElementCompact;
  timeRange?: { start: string; end: string };
  expand?: boolean;
  urlFilter?: (url: string) => boolean;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  useMultiGet?: boolean;
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<DAVCalendarObject[]> => {
  const {
    calendar,
    objectUrls,
    filters: customFilters,
    timeRange,
    headers,
    expand,
    urlFilter = (url: string) => Boolean(url?.includes('.ics')),
    useMultiGet = true,
    headersToExclude,
    fetchOptions = {},
    fetch: fetchOverride,
  } = params;

  if (expand && !timeRange) throw new Error('timeRange is required when expand is true');
  if (timeRange) {
    validateTimeRange(timeRange);
  }
  debug(`Fetching calendar objects from ${calendar?.url}`);
  const requiredFields: Array<'url'> = ['url'];
  if (!calendar || !hasFields(calendar, requiredFields)) {
    if (!calendar) {
      throw new Error('cannot fetchCalendarObjects for undefined calendar');
    }
    throw new Error(
      `calendar must have ${findMissingFieldNames(
        calendar,
        requiredFields,
      )} before fetchCalendarObjects`,
    );
  }

  // Default to events; full collection sync supplies a VCALENDAR-only filter.
  const filters: ElementCompact = customFilters ?? [
    {
      'comp-filter': {
        _attributes: {
          name: 'VCALENDAR',
        },
        'comp-filter': {
          _attributes: {
            name: 'VEVENT',
          },
          ...(timeRange
            ? {
                'time-range': {
                  _attributes: {
                    start: `${new Date(timeRange.start)
                      .toISOString()
                      .slice(0, 19)
                      .replace(/[-:.]/g, '')}Z`,
                    end: `${new Date(timeRange.end)
                      .toISOString()
                      .slice(0, 19)
                      .replace(/[-:.]/g, '')}Z`,
                  },
                },
              }
            : {}),
        },
      },
    },
  ];

  const calendarUrlKey = getDAVUrlKey(calendar.url, calendar.url);
  const calendarBaseUrl = ensureTrailingSlash(calendar.url);
  const expandProps =
    expand && timeRange
      ? {
          [`${DAVNamespaceShort.CALDAV}:expand`]: {
            _attributes: {
              start: `${new Date(timeRange.start)
                .toISOString()
                .slice(0, 19)
                .replace(/[-:.]/g, '')}Z`,
              end: `${new Date(timeRange.end).toISOString().slice(0, 19).replace(/[-:.]/g, '')}Z`,
            },
          },
        }
      : {};

  let initialResponses: DAVResponse[] = [];
  // fetch all objects of the calendar
  if (!objectUrls) {
    initialResponses = await calendarQuery({
      url: calendar.url,
      props: {
        [`${DAVNamespaceShort.DAV}:getetag`]: {},
        ...((expand && timeRange) || !useMultiGet
          ? {
              [`${DAVNamespaceShort.CALDAV}:calendar-data`]: expandProps,
            }
          : {}),
      },
      filters,
      depth: '1',
      headers: excludeHeaders(headers, headersToExclude),
      headersToExclude,
      fetchOptions,
      fetch: fetchOverride,
    });
  }

  const filteredInitialResponses = objectUrls
    ? []
    : initialResponses.flatMap((res) => {
        if (typeof res.href !== 'string' || res.href.trim().length === 0) return [];
        if (hasOwn(res.props?.resourcetype ?? {}, 'collection')) return [];
        const fullUrl = new URL(res.href, calendarBaseUrl).href;
        if (getDAVUrlKey(fullUrl, calendar.url) === calendarUrlKey) return [];
        return urlFilter(fullUrl) ? [{ res, fullUrl }] : [];
      });

  const calendarObjectUrls = (
    objectUrls
      ? objectUrls
          .filter((url): url is string => typeof url === 'string' && url.trim().length > 0)
          .map((url) => new URL(url, calendarBaseUrl).href) // patch up to full url if url is not full
          .filter((url) => getDAVUrlKey(url, calendar.url) !== calendarUrlKey)
          .filter(urlFilter) // custom filter function on calendar objects
      : filteredInitialResponses.map(({ fullUrl }) => fullUrl)
  ).map((url) => {
    const parsedUrl = new URL(url);
    return `${parsedUrl.pathname}${parsedUrl.search}`;
  }); // obtain the path and query of the url

  const targetUrls = new Set(calendarObjectUrls.map((url) => getDAVUrlKey(url, calendar.url)));
  let calendarObjectResults: DAVResponse[] = [];

  if (calendarObjectUrls.length > 0) {
    if ((expand || !useMultiGet) && !objectUrls) {
      calendarObjectResults = filteredInitialResponses.map(({ res }) => res);
    } else if (!useMultiGet) {
      calendarObjectResults = await calendarQuery({
        url: calendar.url,
        props: {
          [`${DAVNamespaceShort.DAV}:getetag`]: {},
          [`${DAVNamespaceShort.CALDAV}:calendar-data`]: expandProps,
        },
        filters,
        depth: '1',
        headers: excludeHeaders(headers, headersToExclude),
        headersToExclude,
        fetchOptions,
        fetch: fetchOverride,
      });
      calendarObjectResults = calendarObjectResults.filter((res) => {
        if (typeof res.href !== 'string' || res.href.trim().length === 0) return false;
        const fullUrl = new URL(res.href, calendarBaseUrl).href;
        return targetUrls.has(getDAVUrlKey(fullUrl, calendar.url));
      });
    } else {
      calendarObjectResults = await calendarMultiGet({
        url: calendar.url,
        props: {
          [`${DAVNamespaceShort.DAV}:getetag`]: {},
          [`${DAVNamespaceShort.CALDAV}:calendar-data`]: expandProps,
        },
        objectUrls: calendarObjectUrls,
        depth: '1',
        headers: excludeHeaders(headers, headersToExclude),
        headersToExclude,
        fetchOptions,
        fetch: fetchOverride,
      });
    }
  }

  assertDAVObjectResponses(
    calendarObjectResults,
    'calendarData',
    calendarObjectUrls,
    calendar.url,
    'Calendar object fetch failed',
  );
  return calendarObjectResults.map((res) => ({
    url: new URL(res.href ?? '', ensureTrailingSlash(calendar.url)).href,
    etag: getDAVText(res.props?.getetag),
    data: res.props?.calendarData?._cdata ?? res.props?.calendarData,
  }));
};

export const createCalendarObject = async (params: {
  calendar: DAVCalendar;
  iCalString: string;
  filename: string;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<Response> => {
  const {
    calendar,
    iCalString,
    filename,
    headers,
    headersToExclude,
    fetchOptions = {},
    fetch: fetchOverride,
  } = params;

  return createObject({
    url: getObjectUrl(calendar.url, filename),
    data: iCalString,
    headers: excludeHeaders(
      {
        'content-type': 'text/calendar; charset=utf-8',
        'If-None-Match': '*',
        ...headers,
      },
      headersToExclude,
    ),
    headersToExclude,
    fetchOptions,
    fetch: fetchOverride,
  });
};

export const updateCalendarObject = async (params: {
  calendarObject: DAVCalendarObject;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<Response> => {
  const {
    calendarObject,
    headers,
    headersToExclude,
    fetchOptions = {},
    fetch: fetchOverride,
  } = params;
  return updateObject({
    url: calendarObject.url,
    data: calendarObject.data,
    etag: calendarObject.etag,
    headers: excludeHeaders(
      {
        'content-type': 'text/calendar; charset=utf-8',
        ...headers,
      },
      headersToExclude,
    ),
    headersToExclude,
    fetchOptions,
    fetch: fetchOverride,
  });
};

export const deleteCalendarObject = async (params: {
  calendarObject: DAVCalendarObject;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<Response> => {
  const {
    calendarObject,
    headers,
    headersToExclude,
    fetchOptions = {},
    fetch: fetchOverride,
  } = params;
  return deleteObject({
    url: calendarObject.url,
    etag: calendarObject.etag,
    headers: excludeHeaders(headers, headersToExclude),
    headersToExclude,
    fetchOptions,
    fetch: fetchOverride,
  });
};

/**
 * Sync remote calendars to local
 */
export const syncCalendars: SyncCalendars = async (params: {
  oldCalendars: DAVCalendar[];
  headers?: Record<string, string>;
  headersToExclude?: string[];
  account?: DAVAccount;
  detailedResult?: boolean;
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<any> => {
  const {
    oldCalendars,
    account,
    detailedResult,
    headers,
    headersToExclude,
    fetchOptions = {},
    fetch: fetchOverride,
  } = params;
  if (!account) {
    throw new Error('Must have account before syncCalendars');
  }

  const localCalendars = oldCalendars ?? account.calendars ?? [];
  const remoteCalendars = await fetchCalendars({
    account,
    headers: excludeHeaders(headers, headersToExclude),
    headersToExclude,
    fetchOptions,
    fetch: fetchOverride,
  });

  const baseUrl = account.rootUrl ?? account.homeUrl ?? account.serverUrl;
  const localByUrl = new Map(localCalendars.map((cal) => [getDAVUrlKey(cal.url, baseUrl), cal]));
  const remoteByUrl = new Map(remoteCalendars.map((cal) => [getDAVUrlKey(cal.url, baseUrl), cal]));
  const created = remoteCalendars.filter((cal) => !localByUrl.has(getDAVUrlKey(cal.url, baseUrl)));
  const updated: Array<{ local: DAVCalendar; remote: DAVCalendar }> = [];
  const unchanged: DAVCalendar[] = [];
  const deleted: DAVCalendar[] = [];
  for (const local of localCalendars) {
    const remote = remoteByUrl.get(getDAVUrlKey(local.url, baseUrl));
    if (!remote) deleted.push(local);
    else if (
      (!remote.syncToken && !remote.ctag) ||
      (remote.syncToken && remote.syncToken !== local.syncToken) ||
      (remote.ctag && remote.ctag !== local.ctag)
    )
      updated.push({ local, remote });
    else unchanged.push(local);
  }
  debug(`updated calendars: ${updated.map(({ remote }) => remote.displayName)}`);

  const updatedWithObjects: DAVCalendar[] = await Promise.all(
    updated.map(async ({ local, remote }) => {
      const fetchObjects = async (fetchParams?: {
        collection: DAVCalendar;
        headers?: Record<string, string>;
        headersToExclude?: string[];
        fetchOptions?: RequestInit;
        fetch?: typeof fetch;
      }): Promise<DAVCalendarObject[]> => {
        if (!fetchParams) return [];
        const { collection, ...requestParams } = fetchParams;
        return fetchCalendarObjects({
          ...requestParams,
          calendar: collection,
          filters: { 'comp-filter': { _attributes: { name: 'VCALENDAR' } } },
          urlFilter: (url) =>
            getDAVUrlKey(url, collection.url) !== getDAVUrlKey(collection.url, collection.url),
        });
      };
      const usesWebdavSync = Boolean(remote.reports?.includes('syncCollection'));
      const collection: DAVCalendar = {
        ...remote,
        // If basic sync is used because sync-collection is unavailable, a changed
        // syncToken with an unchanged ctag must still trigger a full fetch.
        ctag:
          !usesWebdavSync &&
          remote.syncToken &&
          remote.syncToken !== local.syncToken &&
          remote.ctag === local.ctag
            ? undefined
            : local.ctag,
        syncToken: local.syncToken,
        objects: local.objects,
        objectMultiGet: calendarMultiGet,
        fetchObjects,
      };
      const result = await smartCollectionSync({
        collection,
        detailedResult: false,
        headers: excludeHeaders(headers, headersToExclude),
        headersToExclude,
        account,
        fetchOptions,
        fetch: fetchOverride,
      });
      const { objectMultiGet: _objectMultiGet, fetchObjects: _fetchObjects, ...synced } = result;
      return {
        ...synced,
        ctag: usesWebdavSync ? (remote.ctag ?? synced.ctag) : (synced.ctag ?? remote.ctag),
        syncToken: usesWebdavSync ? synced.syncToken : (remote.syncToken ?? synced.syncToken),
      };
    }),
  );
  return detailedResult
    ? {
        created,
        updated: updatedWithObjects,
        deleted,
      }
    : [...unchanged, ...created, ...updatedWithObjects];
};

export const syncCalendarsDetailed: SyncCalendarsDetailed = async (params: {
  oldCalendars: DAVCalendar[];
  headers?: Record<string, string>;
  headersToExclude?: string[];
  account?: DAVAccount;
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<SyncCalendarsDetailedResult> => syncCalendars({ ...params, detailedResult: true });

export const freeBusyQuery = async (params: {
  url: string;
  timeRange: { start: string; end: string };
  depth?: DAVDepth;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<DAVResponse> => {
  const {
    url,
    timeRange,
    depth,
    headers,
    headersToExclude,
    fetchOptions = {},
    fetch: fetchOverride,
  } = params;

  if (!timeRange) {
    throw new Error('timeRange is required');
  }
  validateTimeRange(timeRange);

  const result = await collectionQuery({
    url,
    body: {
      'free-busy-query': cleanupFalsy({
        _attributes: getDAVAttribute([DAVNamespace.CALDAV]),
        [`${DAVNamespaceShort.CALDAV}:time-range`]: {
          _attributes: {
            start: `${new Date(timeRange.start).toISOString().slice(0, 19).replace(/[-:.]/g, '')}Z`,
            end: `${new Date(timeRange.end).toISOString().slice(0, 19).replace(/[-:.]/g, '')}Z`,
          },
        },
      }),
    },
    defaultNamespace: DAVNamespaceShort.CALDAV,
    depth,
    headers: excludeHeaders(headers, headersToExclude),
    headersToExclude,
    fetchOptions,
    fetch: fetchOverride,
  });
  const response = result[0];
  if (!response) {
    throw new Error('freeBusyQuery returned no response');
  }
  return response;
};
