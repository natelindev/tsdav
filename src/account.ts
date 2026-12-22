import getLogger from 'debug';

import { fetchAddressBooks, fetchVCards } from './addressBook';
import { fetchCalendarObjects, fetchCalendars } from './calendar';
import { DAVNamespaceShort } from './consts';
import { propfind } from './request';
import { DAVAccount } from './types/models';
import { DigestUnsupportedError } from './util/digestAuth';
import { fetch } from './util/fetch';
import { excludeHeaders, mergeHeaders, ensureTrailingSlash } from './util/requestHelpers';
import { findDepthZeroResponse } from './util/responseHelpers';
import { getDAVUrlKey } from './util/syncHelpers';
import { findMissingFieldNames, hasFields } from './util/typeHelpers';

const debug = getLogger('tsdav:account');

const getCandidateRootUrls = (serverUrl: string, discoveredRootUrl: string): string[] => {
  const candidates = [discoveredRootUrl, serverUrl, new URL('/', serverUrl).href];

  return candidates.filter((url, index) => candidates.indexOf(url) === index);
};

export const serviceDiscovery = async (params: {
  account: DAVAccount;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<string> => {
  debug('Service discovery...');
  const { account, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
  const requestFetch = fetchOverride ?? fetch;
  const endpoint = new URL(account.serverUrl);
  const { headers: fetchHeaders, ...fetchOptionsWithoutHeaders } = fetchOptions;

  const uri = new URL(`/.well-known/${account.accountType}`, endpoint);
  uri.protocol = endpoint.protocol ?? 'http';

  const extractRedirect = (response: Response): string | undefined => {
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('Location');
      if (typeof location === 'string' && location.length) {
        debug(`Service discovery redirected to ${location}`);
        // Relative Location values use the actual discovery request as their base.
        return new URL(location, uri).href;
      }
    }
    return undefined;
  };

  // Try PROPFIND first (standard method for CalDAV/CardDAV service discovery)
  try {
    const response = await requestFetch(uri.href, {
      ...fetchOptionsWithoutHeaders,
      // the following fields are essential to discovery; do not allow
      // fetchOptions to override them.
      method: 'PROPFIND',
      headers: excludeHeaders(
        mergeHeaders({ 'Content-Type': 'text/xml;charset=UTF-8' }, headers, fetchHeaders),
        headersToExclude,
      ),
      body: `<?xml version="1.0" encoding="utf-8" ?>
<d:propfind xmlns:d="DAV:">
  <d:prop>
    <d:resourcetype/>
  </d:prop>
</d:propfind>`,
      redirect: 'manual' as RequestRedirect,
    });

    const redirectUrl = extractRedirect(response);
    if (redirectUrl) {
      return redirectUrl;
    }
  } catch (err) {
    // Only a failed request means "no .well-known here"; an auth layer that
    // cannot run on this runtime fails the same way on every other URL.
    if (err instanceof DigestUnsupportedError) throw err;
    debug(`Service discovery PROPFIND failed: ${(err as Error).stack}`);
  }

  // Some servers (e.g. sabre-based like RoundCube) only redirect GET requests
  // at .well-known endpoints, so try GET as a fallback
  try {
    const response = await requestFetch(uri.href, {
      ...fetchOptionsWithoutHeaders,
      method: 'GET',
      body: undefined,
      headers: excludeHeaders(mergeHeaders(headers, fetchHeaders), headersToExclude),
      redirect: 'manual' as RequestRedirect,
    });

    const redirectUrl = extractRedirect(response);
    if (redirectUrl) {
      return redirectUrl;
    }
  } catch (err) {
    if (err instanceof DigestUnsupportedError) throw err;
    debug(`Service discovery GET failed: ${(err as Error).stack}`);
  }

  return endpoint.href;
};

const extractHref = (raw: unknown): string | undefined => {
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.trim();
  }
  if (Array.isArray(raw)) {
    for (const item of raw) {
      const found = extractHref(item);
      if (found) return found;
    }
    return undefined;
  }
  if (raw && typeof raw === 'object') {
    if ('_cdata' in raw && typeof (raw as { _cdata: unknown })._cdata === 'string') {
      const cdata = (raw as { _cdata: string })._cdata.trim();
      if (cdata.length > 0) return cdata;
    }
    if ('_text' in raw && typeof (raw as { _text: unknown })._text === 'string') {
      const text = (raw as { _text: string })._text.trim();
      if (text.length > 0) return text;
    }
  }
  return undefined;
};

export const fetchPrincipalUrl = async (params: {
  account: DAVAccount;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<string> => {
  const { account, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
  const requiredFields: Array<'rootUrl'> = ['rootUrl'];
  if (!hasFields(account, requiredFields)) {
    throw new Error(
      `account must have ${findMissingFieldNames(
        account,
        requiredFields,
      )} before fetchPrincipalUrl`,
    );
  }
  debug(`Fetching principal url from path ${account.rootUrl}`);
  const responses = await propfind({
    url: account.rootUrl,
    props: {
      [`${DAVNamespaceShort.DAV}:current-user-principal`]: {},
    },
    depth: '0',
    headers: excludeHeaders(headers, headersToExclude),
    headersToExclude,
    fetchOptions,
    fetch: fetchOverride,
  });
  const response = findDepthZeroResponse(responses, account.rootUrl);
  if (!response?.ok || (response.raw != null && !response.raw.multistatus)) {
    debug(`Fetch principal url failed: ${response?.statusText ?? 'empty response'}`);
    if (response?.status === 401) {
      throw new Error(`Invalid credentials: PROPFIND ${account.rootUrl} returned 401 Unauthorized`);
    }
    throw new Error('cannot find principalUrl');
  }

  const principalHref = extractHref(response.props?.currentUserPrincipal?.href);
  if (!principalHref) {
    debug('Fetch principal url failed: missing current-user-principal href');
    throw new Error('cannot find principalUrl');
  }

  debug(`Fetched principal url ${principalHref}`);
  return new URL(principalHref, ensureTrailingSlash(account.rootUrl)).href;
};

export const fetchHomeUrl = async (params: {
  account: DAVAccount;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<string> => {
  const { account, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
  const requiredFields: Array<'principalUrl' | 'rootUrl'> = ['principalUrl', 'rootUrl'];
  if (!hasFields(account, requiredFields)) {
    throw new Error(
      `account must have ${findMissingFieldNames(account, requiredFields)} before fetchHomeUrl`,
    );
  }

  debug(`Fetch home url from ${account.principalUrl}`);
  const responses = await propfind({
    url: account.principalUrl,
    props:
      account.accountType === 'caldav'
        ? { [`${DAVNamespaceShort.CALDAV}:calendar-home-set`]: {} }
        : { [`${DAVNamespaceShort.CARDDAV}:addressbook-home-set`]: {} },
    depth: '0',
    headers: excludeHeaders(headers, headersToExclude),
    headersToExclude,
    fetchOptions,
    fetch: fetchOverride,
  });

  const matched = findDepthZeroResponse(responses, account.principalUrl);
  if (!matched || !matched.ok || (matched.raw != null && !matched.raw.multistatus)) {
    debug(
      `Fetch home url failed with status ${matched?.statusText} and error ${JSON.stringify(responses.map((r) => r.error))}`,
    );
    throw new Error('cannot find homeUrl');
  }

  const homeHref = extractHref(
    account.accountType === 'caldav'
      ? matched.props?.calendarHomeSet?.href
      : matched.props?.addressbookHomeSet?.href,
  );
  if (!homeHref) {
    debug(
      `Fetch home url failed: server did not return a ${
        account.accountType === 'caldav' ? 'calendar-home-set' : 'addressbook-home-set'
      } href`,
    );
    throw new Error('cannot find homeUrl');
  }

  const result = new URL(homeHref, account.principalUrl).href;
  debug(`Fetched home url ${result}`);
  return result;
};

export const createAccount = async (params: {
  account: DAVAccount;
  headers?: Record<string, string>;
  headersToExclude?: string[];
  loadCollections?: boolean;
  loadObjects?: boolean;
  fetchOptions?: RequestInit;
  fetch?: typeof fetch;
}): Promise<DAVAccount> => {
  const {
    account,
    headers,
    loadCollections = false,
    loadObjects = false,
    headersToExclude,
    fetchOptions = {},
    fetch: fetchOverride,
  } = params;
  const newAccount: DAVAccount = { ...account };
  const discoveredRootUrl =
    account.rootUrl ??
    (await serviceDiscovery({
      account,
      headers: excludeHeaders(headers, headersToExclude),
      headersToExclude,
      fetchOptions,
      fetch: fetchOverride,
    }));

  if (account.rootUrl) {
    newAccount.rootUrl = account.rootUrl;
  } else if (account.principalUrl) {
    newAccount.rootUrl = discoveredRootUrl;
  } else {
    const findPrincipalUrl = async (
      rootUrls: string[],
      index = 0,
      lastPrincipalError?: Error,
    ): Promise<{ rootUrl: string; principalUrl: string }> => {
      const rootUrl = rootUrls[index];
      if (!rootUrl) {
        throw lastPrincipalError ?? new Error('cannot find principalUrl');
      }

      try {
        const principalUrl = await fetchPrincipalUrl({
          account: {
            ...newAccount,
            rootUrl,
          },
          headers: excludeHeaders(headers, headersToExclude),
          headersToExclude,
          fetchOptions,
          fetch: fetchOverride,
        });

        return { rootUrl, principalUrl };
      } catch (err) {
        // Trying the next candidate cannot help, and its error would replace this one.
        if (err instanceof DigestUnsupportedError) throw err;
        // A 401 on one candidate explains why the others failed better than
        // their own errors (e.g. an HTML page at the server root), so keep it.
        const isCredentialsError = lastPrincipalError?.message.startsWith('Invalid credentials');
        return findPrincipalUrl(
          rootUrls,
          index + 1,
          isCredentialsError ? lastPrincipalError : (err as Error),
        );
      }
    };

    const { rootUrl, principalUrl } = await findPrincipalUrl(
      getCandidateRootUrls(account.serverUrl, discoveredRootUrl),
    );
    newAccount.rootUrl = rootUrl;
    newAccount.principalUrl = principalUrl;
  }

  newAccount.principalUrl =
    account.principalUrl ??
    newAccount.principalUrl ??
    (await fetchPrincipalUrl({
      account: newAccount,
      headers: excludeHeaders(headers, headersToExclude),
      headersToExclude,
      fetchOptions,
      fetch: fetchOverride,
    }));
  newAccount.homeUrl =
    account.homeUrl ??
    (await fetchHomeUrl({
      account: newAccount,
      headers: excludeHeaders(headers, headersToExclude),
      headersToExclude,
      fetchOptions,
      fetch: fetchOverride,
    }));
  // to load objects you must first load collections
  if (loadCollections || loadObjects) {
    if (account.accountType === 'caldav') {
      newAccount.calendars = await fetchCalendars({
        headers: excludeHeaders(headers, headersToExclude),
        headersToExclude,
        account: newAccount,
        fetchOptions,
        fetch: fetchOverride,
      });
    } else if (account.accountType === 'carddav') {
      newAccount.addressBooks = await fetchAddressBooks({
        headers: excludeHeaders(headers, headersToExclude),
        headersToExclude,
        account: newAccount,
        fetchOptions,
        fetch: fetchOverride,
      });
    }
  }
  if (loadObjects) {
    if (account.accountType === 'caldav' && newAccount.calendars) {
      newAccount.calendars = await Promise.all(
        newAccount.calendars.map(async (cal) => ({
          ...cal,
          objects: await fetchCalendarObjects({
            calendar: cal,
            filters: { 'comp-filter': { _attributes: { name: 'VCALENDAR' } } },
            urlFilter: (url) => getDAVUrlKey(url, cal.url) !== getDAVUrlKey(cal.url, cal.url),
            headers: excludeHeaders(headers, headersToExclude),
            headersToExclude,
            fetchOptions,
            fetch: fetchOverride,
          }),
        })),
      );
    } else if (account.accountType === 'carddav' && newAccount.addressBooks) {
      newAccount.addressBooks = await Promise.all(
        newAccount.addressBooks.map(async (addr) => ({
          ...addr,
          objects: await fetchVCards({
            addressBook: addr,
            headers: excludeHeaders(headers, headersToExclude),
            headersToExclude,
            fetchOptions,
            fetch: fetchOverride,
          }),
        })),
      );
    }
  }

  return newAccount;
};
