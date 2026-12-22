Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
//#region \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
		key = keys[i];
		if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
			get: ((k) => from[k]).bind(null, key),
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
//#endregion
let debug = require("debug");
debug = __toESM(debug);
let xml_js = require("xml-js");
xml_js = __toESM(xml_js);
//#region src/consts.ts
let DAVNamespace = /* @__PURE__ */ function(DAVNamespace) {
	DAVNamespace["CALENDAR_SERVER"] = "http://calendarserver.org/ns/";
	DAVNamespace["CALDAV_APPLE"] = "http://apple.com/ns/ical/";
	DAVNamespace["CALDAV"] = "urn:ietf:params:xml:ns:caldav";
	DAVNamespace["CARDDAV"] = "urn:ietf:params:xml:ns:carddav";
	DAVNamespace["DAV"] = "DAV:";
	return DAVNamespace;
}({});
const DAVAttributeMap = {
	["urn:ietf:params:xml:ns:caldav"]: "xmlns:c",
	["urn:ietf:params:xml:ns:carddav"]: "xmlns:card",
	["http://calendarserver.org/ns/"]: "xmlns:cs",
	["http://apple.com/ns/ical/"]: "xmlns:ca",
	["DAV:"]: "xmlns:d"
};
let DAVNamespaceShort = /* @__PURE__ */ function(DAVNamespaceShort) {
	DAVNamespaceShort["CALDAV"] = "c";
	DAVNamespaceShort["CARDDAV"] = "card";
	DAVNamespaceShort["CALENDAR_SERVER"] = "cs";
	DAVNamespaceShort["CALDAV_APPLE"] = "ca";
	DAVNamespaceShort["DAV"] = "d";
	return DAVNamespaceShort;
}({});
let ICALObjects = /* @__PURE__ */ function(ICALObjects) {
	ICALObjects["VEVENT"] = "VEVENT";
	ICALObjects["VTODO"] = "VTODO";
	ICALObjects["VJOURNAL"] = "VJOURNAL";
	ICALObjects["VFREEBUSY"] = "VFREEBUSY";
	ICALObjects["VTIMEZONE"] = "VTIMEZONE";
	ICALObjects["VALARM"] = "VALARM";
	return ICALObjects;
}({});
//#endregion
//#region src/util/fetch.ts
/**
* Resolve the runtime `fetch` implementation.
*
* All supported runtimes expose a standards-compliant `fetch` on
* `globalThis`:
*   - Node.js >= 18 (the minimum declared in package.json#engines)
*   - Modern browsers
*   - Bun (all versions)
*   - Deno (all versions)
*   - Cloudflare Workers, Electron, KaiOS 3+
*
* Exotic hosts without a global `fetch` must either install a polyfill on
* `globalThis` before making a request, or pass their own `fetch`
* implementation to `createDAVClient`, the `DAVClient` constructor, or the
* individual request helpers.
*/
const fetch = (...args) => {
	if (typeof globalThis !== "undefined" && typeof globalThis.fetch === "function") return globalThis.fetch(...args);
	throw new Error("tsdav: global fetch is not available in this runtime. Upgrade to Node.js >= 18, run under a browser/Bun/Deno, or install a fetch polyfill on globalThis before making a request. You can also pass a custom `fetch` implementation to `createDAVClient`, `DAVClient`, or individual request helpers.");
};
//#endregion
//#region src/util/camelCase.ts
const camelCase = (str) => str.replace(/[-_]+(\w?)/g, (_m, c) => c ? c.toUpperCase() : "");
//#endregion
//#region src/util/typeHelpers.ts
function hasFields(obj, fields) {
	if (!obj) return false;
	const inObj = (object) => object != null && fields.every((f) => object[f]);
	if (Array.isArray(obj)) return obj.length > 0 && obj.every((o) => inObj(o));
	return inObj(obj);
}
const findMissingFieldNames = (obj, fields) => {
	if (!obj || typeof obj !== "object") return fields.map((f) => f.toString()).join(",");
	return fields.reduce((prev, curr) => obj[curr] ? prev : `${prev.length ? `${prev},` : ""}${curr.toString()}`, "");
};
const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
//#endregion
//#region src/util/xml.ts
const davNamespaces = new Set(Object.values(DAVNamespace));
const standardNamespaces = new Map([
	...[
		"multistatus",
		"response",
		"propstat",
		"prop",
		"href",
		"status",
		"error",
		"responsedescription",
		"resourcetype",
		"collection",
		"getetag",
		"displayname",
		"syncToken",
		"supportedReportSet",
		"supportedReport",
		"report",
		"currentUserPrincipal"
	].map((name) => [name, "DAV:"]),
	...[
		"calendarData",
		"calendar",
		"calendarDescription",
		"calendarTimezone",
		"calendarHomeSet",
		"calendarUserAddressSet",
		"supportedCalendarComponentSet",
		"comp"
	].map((name) => [name, "urn:ietf:params:xml:ns:caldav"]),
	...[
		"addressData",
		"addressbook",
		"addressbookHomeSet"
	].map((name) => [name, "urn:ietf:params:xml:ns:carddav"]),
	["getctag", "http://calendarserver.org/ns/"],
	["calendarColor", "http://apple.com/ns/ical/"]
]);
const normalizedKey = (name, namespace) => {
	const localName = camelCase(name.replace(/^.*:/, ""));
	const standardNamespace = standardNamespaces.get(localName);
	return namespace && standardNamespace && namespace !== standardNamespace ? `{${namespace}}${localName}` : localName;
};
const normalizeElement = (element, inheritedNamespaces) => {
	const namespaceContext = Object.assign(Object.create(null), inheritedNamespaces);
	const attributes = Object.create(null);
	for (const [name, value] of Object.entries(element.attributes ?? {})) {
		if (name === "xmlns" || name.startsWith("xmlns:")) namespaceContext[name === "xmlns" ? "" : name.slice(6)] = String(value);
		if (name !== "xmlns") attributes[name] = value;
	}
	const name = element.name ?? "";
	const separator = name.indexOf(":");
	const namespace = namespaceContext[separator === -1 ? "" : name.slice(0, separator)] ?? "";
	const children = element.elements ?? [];
	const elements = children.filter((child) => child.type === "element");
	const text = children.filter((child) => child.type === "text" || child.type === "cdata").map((child) => String(child.text ?? child.cdata ?? "")).join("");
	const value = {};
	const namespaces = Object.create(null);
	if (Object.keys(attributes).length) value._attributes = attributes;
	if (!elements.length) {
		const hasText = children.some((child) => child.type === "text");
		const hasCdata = children.some((child) => child.type === "cdata");
		if (hasText) return {
			value: text,
			namespace,
			namespaces
		};
		if (hasCdata) value._cdata = text;
		return {
			value,
			namespace,
			namespaces
		};
	}
	if (text.trim()) value._text = text;
	for (const child of elements) {
		const normalized = normalizeElement(child, namespaceContext);
		const localName = camelCase((child.name ?? "").replace(/^.*:/, ""));
		let key = normalizedKey(child.name ?? "", normalized.namespace);
		const previousNamespace = namespaces[key];
		if (hasOwn(value, key) && previousNamespace !== normalized.namespace) {
			if (davNamespaces.has(normalized.namespace) && !davNamespaces.has(previousNamespace)) {
				const previousKey = `{${previousNamespace}}${localName}`;
				Object.defineProperty(value, previousKey, {
					value: value[key],
					enumerable: true,
					configurable: true,
					writable: true
				});
				namespaces[previousKey] = previousNamespace;
				delete value[key];
			} else key = `{${normalized.namespace}}${localName}`;
		}
		if (hasOwn(value, key)) {
			if (Array.isArray(value[key])) value[key].push(normalized.value);
			else value[key] = [value[key], normalized.value];
		} else Object.defineProperty(value, key, {
			value: normalized.value,
			enumerable: true,
			configurable: true,
			writable: true
		});
		namespaces[key] = normalized.namespace;
		if (localName === "prop" && normalized.namespace === "DAV:") value.propNamespaces = normalized.namespaces;
	}
	return {
		value,
		namespace,
		namespaces
	};
};
/** Preserve XML text order before normalizing DAV names to the existing compact shape. */
const parseDAVXML = (xml) => {
	const document = xml_js.default.xml2js(xml, {
		compact: false,
		ignoreDeclaration: true
	});
	const result = {};
	for (const element of document.elements ?? []) {
		if (element.type !== "element") continue;
		const normalized = normalizeElement(element, {});
		const key = normalizedKey(element.name ?? "", normalized.namespace);
		Object.defineProperty(result, key, {
			value: normalized.value,
			enumerable: true,
			configurable: true,
			writable: true
		});
	}
	return result;
};
/** Keep same-name properties from distinct namespaces across propstat groups. */
const mergeDAVProps = (propStats) => {
	const groups = /* @__PURE__ */ new Map();
	for (const stat of propStats) {
		if (!stat.ok) continue;
		for (const [name, value] of Object.entries(stat.props)) {
			const namespaces = groups.get(name) ?? /* @__PURE__ */ new Map();
			namespaces.set(stat.namespaces?.[name] ?? "", value);
			groups.set(name, namespaces);
		}
	}
	const props = {};
	for (const [name, namespaces] of groups) {
		const primary = [...namespaces.keys()].find((namespace) => davNamespaces.has(namespace)) ?? namespaces.keys().next().value;
		for (const [namespace, value] of namespaces) Object.defineProperty(props, namespace === primary ? name : `{${namespace}}${name}`, {
			value,
			enumerable: true,
			configurable: true,
			writable: true
		});
	}
	return props;
};
//#endregion
//#region src/util/percentEncoding.ts
/**
* Encode every path segment the same way, so hrefs that differ only in
* percent-encoding (`a@b` and `a%40b`, `%2f` and `%2F`) compare equal.
* Only for comparisons: servers may expect the original form in requests.
*/
const normalizePercentEncoding = (href) => {
	let url;
	try {
		url = new URL(href);
	} catch {
		return href;
	}
	url.pathname = url.pathname.split("/").map((segment) => {
		try {
			return encodeURIComponent(decodeURIComponent(segment));
		} catch {
			return segment;
		}
	}).join("/");
	return url.href;
};
//#endregion
//#region src/util/requestHelpers.ts
var requestHelpers_exports = /* @__PURE__ */ __exportAll({
	cleanupFalsy: () => cleanupFalsy,
	conditionalParam: () => conditionalParam,
	ensureTrailingSlash: () => ensureTrailingSlash,
	excludeHeaders: () => excludeHeaders,
	getDAVAttribute: () => getDAVAttribute,
	mergeHeaders: () => mergeHeaders,
	urlContains: () => urlContains,
	urlEquals: () => urlEquals,
	urlMatches: () => urlMatches
});
const normalizeUrl = (url) => {
	const trimmed = url.trim();
	return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
};
/** Ensure a directory or collection URL ends with a trailing slash for relative resolution. */
const ensureTrailingSlash = (url) => {
	const trimmed = url.trim();
	const suffixIndex = trimmed.search(/[?#]/);
	const pathname = suffixIndex === -1 ? trimmed : trimmed.slice(0, suffixIndex);
	const suffix = suffixIndex === -1 ? "" : trimmed.slice(suffixIndex);
	return `${pathname.endsWith("/") ? pathname : `${pathname}/`}${suffix}`;
};
/**
* Strict URL equality after trimming whitespace and a single trailing slash.
* Two URLs are equal if and only if their normalized forms are identical.
*/
const urlEquals = (urlA, urlB) => {
	if (!urlA && !urlB) return true;
	if (!urlA || !urlB) return false;
	return normalizeUrl(urlA) === normalizeUrl(urlB);
};
/**
* Loose URL containment check used for matching DAV responses against known
* collection/principal URLs. Tolerates trailing slashes and partial vs. full
* URLs (e.g. "www.example.com" vs. "https://www.example.com/").
*
* NOTE: this is intentionally permissive to accommodate DAV servers that
* return hrefs as paths instead of full URLs. Callers MUST only compare URLs
* at the same hierarchy level (collection-to-collection, object-to-object).
* Comparing a collection URL against an object URL will produce false
* positives because the collection URL is a prefix of the object URL.
*/
const urlContains = (urlA, urlB) => {
	if (!urlA && !urlB) return true;
	if (!urlA || !urlB) return false;
	const strippedUrlA = normalizeUrl(urlA);
	const strippedUrlB = normalizeUrl(urlB);
	return strippedUrlA.includes(strippedUrlB) || strippedUrlB.includes(strippedUrlA);
};
/**
* Compare two DAV hrefs as resource identifiers after resolving relative
* hrefs against the same collection or account URL.
*/
const urlMatches = (urlA, urlB, baseUrl) => {
	if (!urlA || !urlB || !baseUrl) return urlEquals(urlA, urlB);
	try {
		return urlEquals(normalizePercentEncoding(new URL(urlA, baseUrl).href), normalizePercentEncoding(new URL(urlB, baseUrl).href));
	} catch {
		return urlEquals(urlA, urlB);
	}
};
const getDAVAttribute = (nsArr) => nsArr.reduce((prev, curr) => ({
	...prev,
	[DAVAttributeMap[curr]]: curr
}), {});
const cleanupFalsy = (obj) => Object.entries(obj).reduce((prev, [key, value]) => {
	if (value) return {
		...prev,
		[key]: value
	};
	return prev;
}, {});
const conditionalParam = (key, param) => {
	if (param) return { [key]: param };
	return {};
};
const excludeHeaders = (headers, headersToExclude) => {
	if (!headers) return {};
	if (!headersToExclude || headersToExclude.length === 0) return headers;
	const excludeSet = new Set(headersToExclude.map((h) => h.toLowerCase()));
	return Object.fromEntries(Object.entries(headers).filter(([key]) => !excludeSet.has(key.toLowerCase())));
};
/** Merge all valid HeadersInit forms with case-insensitive last-write-wins semantics. */
const mergeHeaders = (...headerSources) => {
	const headersByLowercaseName = /* @__PURE__ */ new Map();
	const setHeader = (name, value) => {
		headersByLowercaseName.set(name.toLowerCase(), [name, value]);
	};
	for (const source of headerSources) {
		if (!source) continue;
		if (Array.isArray(source)) {
			for (const [name, value] of source) setHeader(name, value);
			continue;
		}
		if (typeof source.forEach === "function") {
			source.forEach((value, name) => {
				setHeader(name, value);
			});
			continue;
		}
		for (const [name, value] of Object.entries(source)) setHeader(name, value);
	}
	return Object.fromEntries(headersByLowercaseName.values());
};
//#endregion
//#region src/util/syncHelpers.ts
/** Stable keys for linear-time DAV resource comparisons. */
const getDAVUrlKey = (url, baseUrl) => {
	let resolved;
	try {
		resolved = normalizePercentEncoding(new URL(url, ensureTrailingSlash(baseUrl)).href);
	} catch {
		resolved = url.trim();
	}
	return resolved.endsWith("/") ? resolved.slice(0, -1) : resolved;
};
const diffDAVObjects = (local, remote, baseUrl, incremental = false, deletedObjects = []) => {
	const localByUrl = new Map(local.map((object) => [getDAVUrlKey(object.url, baseUrl), object]));
	const remoteByUrl = new Map(remote.map((object) => [getDAVUrlKey(object.url, baseUrl), object]));
	const deleted = incremental ? deletedObjects : local.filter((object) => !remoteByUrl.has(getDAVUrlKey(object.url, baseUrl)));
	const deletedUrls = new Set(deleted.map((object) => getDAVUrlKey(object.url, baseUrl)));
	const created = remote.filter((object) => !localByUrl.has(getDAVUrlKey(object.url, baseUrl)));
	const updated = [];
	const unchanged = [];
	for (const object of local) {
		const key = getDAVUrlKey(object.url, baseUrl);
		if (deletedUrls.has(key)) continue;
		const found = remoteByUrl.get(key);
		if (found != null && (found.etag !== object.etag || (incremental || found.etag == null || object.etag == null) && found.data !== void 0 && found.data !== object.data)) updated.push(found);
		else if (found || incremental) unchanged.push(object);
	}
	return {
		created,
		updated,
		deleted,
		unchanged
	};
};
//#endregion
//#region src/util/responseHelpers.ts
const assertDAVResponses = (responses, context) => {
	const failed = responses.find((response) => !response.ok || response.status >= 400);
	if (failed) throw new Error(`${context}: ${failed.status} ${failed.statusText}`);
};
const assertDAVMultistatus = (responses, context) => {
	assertDAVResponses(responses, context);
	if (responses.some((response) => response.raw != null && !response.raw.multistatus)) throw new Error(`${context}: expected a DAV multistatus response`);
	if (responses.some((response) => response.raw?.multistatus?.response && (typeof response.href !== "string" || !response.href))) throw new Error(`${context}: missing href in DAV response`);
};
/**
* Select the target response from a Depth: 0 PROPFIND.
*
* Per RFC 4918 §9.1 and §10.2, a Depth: 0 PROPFIND applies only to the
* Request-URI. Some servers (e.g. cPanel CalDAV on principal URLs) return a
* single 207 response whose `<D:href>` does not match the Request-URI.
* Prefer an href match, and fall back to the lone response when only one was
* returned (ignoring empty `<D:multistatus/>` wrappers).
*/
const findDepthZeroResponse = (responses, targetUrl) => {
	const matched = responses.find((response) => urlMatches(targetUrl, response.href, targetUrl) || urlMatches(targetUrl, response.href, ensureTrailingSlash(targetUrl)));
	if (matched) return matched;
	if (responses.length !== 1) return void 0;
	const [only] = responses;
	if (only.raw?.multistatus && !only.raw.multistatus.response) return;
	return only;
};
const assertDAVDiscovery = (responses, context) => {
	assertDAVResponses(responses, context);
	for (const response of responses) {
		if (response.raw?.multistatus && !response.raw.multistatus.response) continue;
		assertDAVProperty(response, "resourcetype", context);
		if (!response.props || !hasOwn(response.props, "resourcetype") || typeof response.href !== "string" || !response.href) throw new Error(`${context}: missing resourcetype or href in DAV multistatus response`);
	}
};
const assertDAVProperty = (response, name, context) => {
	const failed = response.propStats?.find((stat) => !stat.ok && hasOwn(stat.props, name));
	if (failed && !hasOwn(response.props ?? {}, name)) throw new Error(`${context}: ${name} returned ${failed.status} ${failed.statusText}`);
};
const assertDAVObjectResponses = (responses, property, objectUrls, baseUrl, context) => {
	assertDAVResponses(responses, context);
	const fetchedUrls = /* @__PURE__ */ new Set();
	for (const response of responses) {
		assertDAVProperty(response, property, context);
		if (!response.href || typeof (response.props?.[property]?._cdata ?? response.props?.[property]) !== "string") throw new Error(`${context}: missing ${property} or href`);
		fetchedUrls.add(getDAVUrlKey(response.href, baseUrl));
	}
	const withoutQuery = (url) => getDAVUrlKey(url.replace(/\?.*$/, ""), baseUrl);
	const countsByPath = /* @__PURE__ */ new Map();
	for (const url of objectUrls) {
		const key = withoutQuery(url);
		countsByPath.set(key, (countsByPath.get(key) ?? 0) + 1);
	}
	if (objectUrls.some((url) => !fetchedUrls.has(getDAVUrlKey(url, baseUrl)) && !(countsByPath.get(withoutQuery(url)) === 1 && fetchedUrls.has(withoutQuery(url))))) throw new Error(`${context}: incomplete response`);
};
const getDAVText = (value) => {
	const text = typeof value === "string" || typeof value === "number" ? String(value) : value?._cdata ?? value?._text;
	return typeof text === "string" ? text : void 0;
};
//#endregion
//#region src/request.ts
var request_exports = /* @__PURE__ */ __exportAll({
	createObject: () => createObject,
	davRequest: () => davRequest,
	deleteObject: () => deleteObject,
	propfind: () => propfind,
	updateObject: () => updateObject
});
const debug$7 = (0, debug.default)("tsdav:request");
const parseStatusLine = (statusLine) => {
	const text = getDAVText(statusLine)?.trim() ?? "";
	const match = /^\S+\s+(?<status>\d{3})(?:\s+(?<statusText>.*))?$/.exec(text);
	const status = match?.groups?.status;
	const statusText = match?.groups?.statusText;
	return status ? {
		status: Number.parseInt(status, 10),
		statusText: statusText ?? ""
	} : void 0;
};
const davRequest = async (params) => {
	const { url, init, convertIncoming = true, parseOutgoing = true, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requestFetch = fetchOverride ?? fetch;
	const { headers = {}, body, namespace, method, attributes } = init;
	let processedBody = body;
	if (attributes && body != null && typeof body === "object" && !Array.isArray(body)) processedBody = Object.fromEntries(Object.entries(body).map(([key, value]) => {
		if (value && typeof value === "object" && !Array.isArray(value)) {
			const element = value;
			return [key, {
				...element,
				_attributes: {
					...attributes,
					...element._attributes
				}
			}];
		}
		return [key, value];
	}));
	const xmlBody = convertIncoming && body != null ? typeof body === "string" ? body : xml_js.default.js2xml({
		_declaration: { _attributes: {
			version: "1.0",
			encoding: "utf-8"
		} },
		...processedBody
	}, {
		compact: true,
		spaces: 2,
		elementNameFn: (name) => {
			if (namespace && !/^.+:.+/.test(name)) return `${namespace}:${name}`;
			return name;
		}
	}) : body;
	const fetchOptionsWithoutHeaders = { ...fetchOptions };
	delete fetchOptionsWithoutHeaders.headers;
	const mergedHeaders = excludeHeaders(mergeHeaders(xmlBody != null ? { "Content-Type": "text/xml;charset=UTF-8" } : void 0, cleanupFalsy(headers), fetchOptions.headers), headersToExclude);
	const davResponse = await requestFetch(url, {
		...fetchOptionsWithoutHeaders,
		headers: mergedHeaders,
		body: xmlBody,
		method
	});
	const resText = await davResponse.text();
	if (!davResponse.ok || !davResponse.headers.get("content-type")?.toLowerCase().includes("xml") || !parseOutgoing || !resText) return [{
		href: davResponse.url,
		ok: davResponse.ok,
		status: davResponse.status,
		statusText: davResponse.statusText,
		raw: resText
	}];
	let result;
	try {
		result = parseDAVXML(resText);
	} catch (e) {
		debug$7(`Failed to parse DAV response XML: ${e.message}`);
		return [{
			href: davResponse.url,
			ok: false,
			status: davResponse.status,
			statusText: davResponse.statusText,
			raw: resText,
			parseError: e.message
		}];
	}
	if (!result?.multistatus) return [{
		href: davResponse.url,
		ok: davResponse.ok,
		status: davResponse.status,
		statusText: davResponse.statusText,
		raw: result
	}];
	return (Array.isArray(result.multistatus.response) ? result.multistatus.response : [result.multistatus.response]).flatMap((responseBody) => {
		if (!responseBody) return [{
			raw: result,
			status: davResponse.status,
			statusText: davResponse.statusText,
			ok: davResponse.ok
		}];
		const propStats = (Array.isArray(responseBody.propstat) ? responseBody.propstat : responseBody.propstat ? [responseBody.propstat] : []).map((stat) => {
			const parsed = parseStatusLine(stat.status);
			const status = parsed?.status ?? 0;
			return {
				props: stat.prop ?? {},
				namespaces: stat.propNamespaces,
				status,
				statusText: parsed?.statusText ?? "Invalid DAV property status",
				ok: status >= 200 && status < 300,
				error: stat.error,
				responsedescription: stat.responsedescription
			};
		});
		const failedStatus = propStats.length > 0 && propStats.every((stat) => !stat.ok) ? propStats[0] : void 0;
		const parsedStatus = parseStatusLine(responseBody.status) ?? failedStatus;
		const status = parsedStatus?.status ?? davResponse.status;
		const mergedProps = mergeDAVProps(propStats);
		return (Array.isArray(responseBody.href) ? responseBody.href : [responseBody.href]).map((rawHref) => ({
			raw: result,
			href: getDAVText(rawHref),
			status,
			statusText: parsedStatus?.statusText ?? davResponse.statusText,
			ok: status >= 200 && status < 300,
			error: responseBody.error,
			responsedescription: responseBody.responsedescription,
			propStats,
			props: mergedProps
		}));
	});
};
const propfind = async (params) => {
	const { url, props, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return davRequest({
		url,
		init: {
			method: "PROPFIND",
			headers: excludeHeaders(cleanupFalsy({
				depth,
				...headers
			}), headersToExclude),
			namespace: "d",
			body: { propfind: {
				_attributes: getDAVAttribute([
					"urn:ietf:params:xml:ns:caldav",
					"http://apple.com/ns/ical/",
					"http://calendarserver.org/ns/",
					"urn:ietf:params:xml:ns:carddav",
					"DAV:"
				]),
				prop: props
			} }
		},
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const createObject = async (params) => {
	const { url, data, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requestFetch = fetchOverride ?? fetch;
	const { headers: fetchHeaders, ...fetchOptionsWithoutHeaders } = fetchOptions;
	return requestFetch(url, {
		...fetchOptionsWithoutHeaders,
		method: "PUT",
		body: data,
		headers: excludeHeaders(mergeHeaders(headers, fetchHeaders), headersToExclude)
	});
};
const updateObject = async (params) => {
	const { url, data, etag, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requestFetch = fetchOverride ?? fetch;
	const { headers: fetchHeaders, ...fetchOptionsWithoutHeaders } = fetchOptions;
	return requestFetch(url, {
		...fetchOptionsWithoutHeaders,
		method: "PUT",
		body: data,
		headers: excludeHeaders(mergeHeaders(cleanupFalsy({
			"If-Match": etag,
			...headers
		}), fetchHeaders), headersToExclude)
	});
};
const deleteObject = async (params) => {
	const { url, headers, etag, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requestFetch = fetchOverride ?? fetch;
	const { headers: fetchHeaders, ...fetchOptionsWithoutHeaders } = fetchOptions;
	return requestFetch(url, {
		...fetchOptionsWithoutHeaders,
		method: "DELETE",
		headers: excludeHeaders(mergeHeaders(cleanupFalsy({
			"If-Match": etag,
			...headers
		}), fetchHeaders), headersToExclude)
	});
};
//#endregion
//#region src/collection.ts
var collection_exports = /* @__PURE__ */ __exportAll({
	collectionQuery: () => collectionQuery,
	isCollectionDirty: () => isCollectionDirty,
	makeCollection: () => makeCollection,
	smartCollectionSync: () => smartCollectionSync,
	smartCollectionSyncDetailed: () => smartCollectionSyncDetailed,
	supportedReportSet: () => supportedReportSet,
	syncCollection: () => syncCollection
});
const debug$6 = (0, debug.default)("tsdav:collection");
/** Match a collection's self-href under both standard RFC 3986 and directory-base resolution. */
const collectionUrlMatches = (collectionUrl, href) => urlMatches(collectionUrl, href, collectionUrl) || urlMatches(collectionUrl, href, ensureTrailingSlash(collectionUrl));
const resolveDAVHref = (href, baseUrl) => {
	try {
		return new URL(href, ensureTrailingSlash(baseUrl)).href;
	} catch {
		return href;
	}
};
const collectionQuery = async (params) => {
	const { url, body, depth, defaultNamespace = "d", headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const queryResults = await davRequest({
		url,
		init: {
			method: "REPORT",
			headers: excludeHeaders(cleanupFalsy({
				depth,
				...headers
			}), headersToExclude),
			namespace: defaultNamespace,
			body
		},
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const emptyNotFound = queryResults[0];
	if (defaultNamespace === "c" && body?.["calendar-query"] != null && queryResults.length === 1 && emptyNotFound && emptyNotFound.status === 404 && collectionUrlMatches(url, emptyNotFound.href) && !emptyNotFound.error && Object.keys(emptyNotFound.props ?? {}).length === 0 && typeof emptyNotFound.raw === "object" && emptyNotFound.raw !== null && emptyNotFound.raw.multistatus?.response?.propstat == null) return [];
	const errorResponse = queryResults.find((res) => !res.ok || res.status && res.status >= 400);
	if (errorResponse) throw new Error(`Collection query failed: ${errorResponse.status} ${errorResponse.statusText}. ${typeof errorResponse.raw === "string" ? `Raw response: ${errorResponse.raw.slice(0, 4096)}` : ""}`);
	if ((body?.["calendar-query"] || body?.["calendar-multiget"] || body?.["addressbook-query"] || body?.["addressbook-multiget"]) && queryResults.some((response) => !response.raw?.multistatus)) throw new Error("Collection query failed: expected a DAV multistatus response");
	if ((body?.["calendar-query"] || body?.["calendar-multiget"] || body?.["addressbook-query"] || body?.["addressbook-multiget"]) && queryResults.some((response) => response.raw?.multistatus?.response && (typeof response.href !== "string" || !response.href))) throw new Error("Collection query failed: missing href in DAV response");
	const firstQueryResult = queryResults[0];
	if (queryResults.length === 1 && firstQueryResult && (!firstQueryResult.raw || firstQueryResult.raw.multistatus && !firstQueryResult.raw.multistatus.response) && firstQueryResult.status && firstQueryResult.status < 300) return [];
	return queryResults;
};
const makeCollection = async (params) => {
	const { url, props, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return davRequest({
		url,
		init: {
			method: "MKCOL",
			headers: excludeHeaders(cleanupFalsy({
				depth,
				...headers
			}), headersToExclude),
			namespace: "d",
			body: props ? { mkcol: {
				_attributes: getDAVAttribute([
					"DAV:",
					"urn:ietf:params:xml:ns:caldav",
					"urn:ietf:params:xml:ns:carddav",
					"http://calendarserver.org/ns/",
					"http://apple.com/ns/ical/"
				]),
				set: { prop: props }
			} } : void 0
		},
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const supportedReportSet = async (params) => {
	const { collection, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const res = await propfind({
		url: collection.url,
		props: { [`d:supported-report-set`]: {} },
		depth: "0",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const supportedReport = findDepthZeroResponse(res, collection.url)?.props?.supportedReportSet?.supportedReport;
	if (!supportedReport) return [];
	return (Array.isArray(supportedReport) ? supportedReport : [supportedReport]).map((sr) => sr?.report ? Object.keys(sr.report).find((key) => !key.startsWith("_")) : void 0).filter((name) => typeof name === "string" && name.length > 0);
};
const isCollectionDirty = async (params) => {
	const { collection, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const responses = await propfind({
		url: collection.url,
		props: { [`cs:getctag`]: {} },
		depth: "0",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const res = findDepthZeroResponse(responses, collection.url);
	if (!res) throw new Error("Collection does not exist on server");
	const unavailableCtag = res.propStats?.length && res.propStats.every((stat) => stat.status === 404 && hasOwn(stat.props, "getctag"));
	if (!res.ok && !unavailableCtag) throw new Error(`Collection status check failed: ${res.status} ${res.statusText}`);
	if (res.raw != null && !res.raw.multistatus) throw new Error("Collection status check failed: expected a DAV multistatus response");
	const remoteCtag = getDAVText(res.props?.getctag);
	return {
		isDirty: collection.ctag == null || remoteCtag == null || `${collection.ctag}` !== `${remoteCtag}`,
		newCtag: remoteCtag
	};
};
/**
* This is for webdav sync-collection only
*/
const syncCollection = (params) => {
	const { url, props, headers, syncLevel, syncToken, headersToExclude, fetchOptions, fetch: fetchOverride } = params;
	return davRequest({
		url,
		init: {
			method: "REPORT",
			namespace: "d",
			headers: excludeHeaders({ ...headers }, headersToExclude),
			body: { "sync-collection": {
				_attributes: getDAVAttribute([
					"urn:ietf:params:xml:ns:caldav",
					"urn:ietf:params:xml:ns:carddav",
					"DAV:"
				]),
				"sync-level": syncLevel,
				"sync-token": syncToken,
				[`d:prop`]: props
			} }
		},
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
/** remote collection to local */
const smartCollectionSync = async (params) => {
	const { collection, method, headers, headersToExclude, account, detailedResult, fetchOptions = {}, fetch: fetchOverride } = params;
	const requiredFields = ["accountType", "homeUrl"];
	if (!account || !hasFields(account, requiredFields)) {
		if (!account) throw new Error("no account for smartCollectionSync");
		throw new Error(`account must have ${findMissingFieldNames(account, requiredFields)} before smartCollectionSync`);
	}
	const syncMethod = method ?? (collection.reports?.includes("syncCollection") ? "webdav" : "basic");
	debug$6(`smart collection sync with type ${account.accountType} and method ${syncMethod}`);
	if (syncMethod === "webdav") {
		const requestSync = (syncToken) => syncCollection({
			url: collection.url,
			props: { [`d:getetag`]: {} },
			syncLevel: 1,
			syncToken,
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		});
		let syncToken = collection.syncToken;
		let result = await requestSync(syncToken);
		const hasValidSyncTokenError = (response) => {
			if (typeof response.raw === "string") return response.raw.includes("valid-sync-token");
			if (hasOwn(response.error ?? {}, "validSyncToken")) return true;
			return Boolean(response.propStats?.some((stat) => hasOwn(stat.error ?? {}, "validSyncToken")));
		};
		if (syncToken && result.length === 1 && result[0].status >= 400 && result[0].status < 500 && hasValidSyncTokenError(result[0])) {
			debug$6("sync token rejected by server, starting a full sync");
			syncToken = void 0;
			result = await requestSync(syncToken);
		}
		const isObjectResponse = (r) => {
			return typeof r.href === "string" && getDAVUrlKey(r.href, collection.url) !== getDAVUrlKey(collection.url, collection.url) && !hasOwn(r.props?.resourcetype ?? {}, "collection");
		};
		const isDeletedObjectResponse = (r) => r.status === 404 && !r.propStats?.length && isObjectResponse(r);
		const isUnavailableEtagPropStat = (r) => Boolean(r.propStats?.length) && isObjectResponse(r) && Boolean(r.propStats?.every((stat) => stat.status === 404 && hasOwn(stat.props, "getetag") && Object.keys(stat.props).every((k) => k === "getetag" || k.startsWith("_"))));
		const errorResponse = result.find((r) => (!r.ok || r.status >= 400) && !isDeletedObjectResponse(r) && !isUnavailableEtagPropStat(r));
		if (errorResponse) throw new Error(`Collection sync failed: ${errorResponse.status} ${errorResponse.statusText}`);
		if (result.some((response) => response.raw != null && !response.raw.multistatus)) throw new Error("Collection sync failed: expected a DAV multistatus response");
		if (result.some((response) => response.raw?.multistatus?.response && (typeof response.href !== "string" || !response.href))) throw new Error("Collection sync failed: missing href in DAV response");
		const objectResponses = result.filter(isObjectResponse);
		const changedObjectUrls = objectResponses.filter((o) => !isDeletedObjectResponse(o)).map((r) => r.href);
		const deletedObjectUrls = objectResponses.filter((o) => isDeletedObjectResponse(o)).map((r) => r.href);
		const objectMultiGet = collection.objectMultiGet;
		if (changedObjectUrls.length > 0 && !objectMultiGet) throw new Error("collection.objectMultiGet is required for webdav sync changes");
		const multiGetObjectResponse = changedObjectUrls.length ? await objectMultiGet?.({
			url: collection.url,
			props: {
				[`d:getetag`]: {},
				[`${account.accountType === "caldav" ? "c" : "card"}:${account.accountType === "caldav" ? "calendar-data" : "address-data"}`]: {}
			},
			objectUrls: changedObjectUrls,
			depth: "1",
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		}) ?? [] : [];
		assertDAVObjectResponses(multiGetObjectResponse, account.accountType === "caldav" ? "calendarData" : "addressData", changedObjectUrls, collection.url, "Collection sync multi-get failed");
		const remoteObjects = multiGetObjectResponse.map((res) => {
			return {
				url: resolveDAVHref(res.href ?? "", collection.url),
				etag: getDAVText(res.props?.getetag),
				data: account?.accountType === "caldav" ? res.props?.calendarData?._cdata ?? res.props?.calendarData : res.props?.addressData?._cdata ?? res.props?.addressData
			};
		});
		const localObjects = collection.objects ?? [];
		const deletedObjects = deletedObjectUrls.map((url) => ({
			url: resolveDAVHref(url, collection.url),
			etag: ""
		}));
		const { created, updated, deleted, unchanged } = diffDAVObjects(localObjects, remoteObjects, collection.url, Boolean(syncToken), deletedObjects);
		return {
			...collection,
			objects: detailedResult ? {
				created,
				updated,
				deleted
			} : [
				...unchanged,
				...created,
				...updated
			],
			syncToken: getDAVText(result[0]?.raw?.multistatus?.syncToken) ?? collection.syncToken
		};
	}
	if (syncMethod === "basic") {
		const { isDirty, newCtag } = await isCollectionDirty({
			collection,
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		});
		if (!isDirty) return detailedResult ? {
			...collection,
			objects: {
				created: [],
				updated: [],
				deleted: []
			}
		} : collection;
		const localObjects = collection.objects ?? [];
		if (!collection.fetchObjects) throw new Error("collection.fetchObjects is required for basic sync changes");
		const remoteObjects = await collection.fetchObjects({
			collection,
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		}) ?? [];
		const { created, updated, deleted, unchanged } = diffDAVObjects(localObjects, remoteObjects, collection.url);
		return {
			...collection,
			objects: detailedResult ? {
				created,
				updated,
				deleted
			} : [
				...unchanged,
				...created,
				...updated
			],
			ctag: newCtag
		};
	}
	return detailedResult ? {
		...collection,
		objects: {
			created: [],
			updated: [],
			deleted: []
		}
	} : collection;
};
const smartCollectionSyncDetailed = async (params) => smartCollectionSync({
	...params,
	detailedResult: true
});
//#endregion
//#region src/util/objectUrl.ts
/**
* Resolve a new object's URL from its collection URL and file name.
*
* The file name is one path segment, not a relative URL: `?`, `#`, `\`, a
* stray `%`, and whitespace or control characters are percent-encoded, and the
* `./` prefix keeps a name like `urn:uuid:1.ics` from parsing as a URL scheme.
* Valid percent-escapes are kept, so already-encoded names are not encoded twice.
*/
const getObjectUrl = (collectionUrl, filename) => {
	if (!filename || filename.includes("/") || /^(?:\.|%2e){1,2}$/i.test(filename)) throw new Error(`Invalid object filename "${filename}": expected a single path segment`);
	const segment = filename.replace(/%(?![\da-f]{2})|[?#\\\x00-\x20\x7f]/gi, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`);
	return new URL(`./${segment}`, ensureTrailingSlash(collectionUrl)).href;
};
//#endregion
//#region src/addressBook.ts
var addressBook_exports = /* @__PURE__ */ __exportAll({
	addressBookMultiGet: () => addressBookMultiGet,
	addressBookQuery: () => addressBookQuery,
	createVCard: () => createVCard,
	deleteVCard: () => deleteVCard,
	fetchAddressBooks: () => fetchAddressBooks,
	fetchVCards: () => fetchVCards,
	updateVCard: () => updateVCard
});
const debug$5 = (0, debug.default)("tsdav:addressBook");
const addressBookQuery = async (params) => {
	const { url, props, filters, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return collectionQuery({
		url,
		body: { "addressbook-query": cleanupFalsy({
			_attributes: getDAVAttribute(["urn:ietf:params:xml:ns:carddav", "DAV:"]),
			[`d:prop`]: props,
			filter: filters ?? { "prop-filter": { _attributes: { name: "FN" } } }
		}) },
		defaultNamespace: "card",
		depth,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const addressBookMultiGet = async (params) => {
	const { url, props, objectUrls, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return collectionQuery({
		url,
		body: { "addressbook-multiget": cleanupFalsy({
			_attributes: getDAVAttribute(["DAV:", "urn:ietf:params:xml:ns:carddav"]),
			[`d:prop`]: props,
			[`d:href`]: objectUrls
		}) },
		defaultNamespace: "card",
		depth,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const fetchAddressBooks = async (params) => {
	const { account, headers, props: customProps, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params ?? {};
	const requiredFields = ["homeUrl", "rootUrl"];
	if (!account || !hasFields(account, requiredFields)) {
		if (!account) throw new Error("no account for fetchAddressBooks");
		throw new Error(`account must have ${findMissingFieldNames(account, requiredFields)} before fetchAddressBooks`);
	}
	const res = await propfind({
		url: account.homeUrl,
		props: {
			...customProps ?? {
				[`d:displayname`]: {},
				[`cs:getctag`]: {},
				[`d:resourcetype`]: {},
				[`d:sync-token`]: {}
			},
			[`d:resourcetype`]: {}
		},
		depth: "1",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	assertDAVDiscovery(res, "Address book discovery failed");
	return Promise.all(res.filter((r) => Object.keys(r.props?.resourcetype ?? {}).includes("addressbook")).map((rs) => {
		const displayName = getDAVText(rs.props?.displayname) ?? "";
		debug$5(`Found address book named ${displayName},
             props: ${JSON.stringify(rs.props)}`);
		return {
			url: new URL(rs.href ?? "", ensureTrailingSlash(account.homeUrl ?? "")).href,
			ctag: getDAVText(rs.props?.getctag),
			displayName,
			resourcetype: Object.keys(rs.props?.resourcetype ?? {}).filter((key) => !key.startsWith("_")),
			syncToken: getDAVText(rs.props?.syncToken)
		};
	}).map(async (addr) => ({
		...addr,
		reports: await supportedReportSet({
			collection: addr,
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		})
	})));
};
const fetchVCards = async (params) => {
	const { addressBook, headers, objectUrls, headersToExclude, urlFilter = (url) => Boolean(url), useMultiGet = true, fetchOptions = {}, fetch: fetchOverride } = params;
	debug$5(`Fetching vcards from ${addressBook?.url}`);
	const requiredFields = ["url"];
	if (!addressBook || !hasFields(addressBook, requiredFields)) {
		if (!addressBook) throw new Error("cannot fetchVCards for undefined addressBook");
		throw new Error(`addressBook must have ${findMissingFieldNames(addressBook, requiredFields)} before fetchVCards`);
	}
	const collectionUrlKey = getDAVUrlKey(addressBook.url, addressBook.url);
	const collectionBaseUrl = ensureTrailingSlash(addressBook.url);
	let initialResponses = [];
	if (!objectUrls) {
		if (useMultiGet) {
			initialResponses = await propfind({
				url: addressBook.url,
				props: {
					[`d:getetag`]: {},
					[`d:resourcetype`]: {}
				},
				depth: "1",
				headers: excludeHeaders(headers, headersToExclude),
				headersToExclude,
				fetchOptions,
				fetch: fetchOverride
			});
			assertDAVMultistatus(initialResponses, "VCard fetch failed");
		} else initialResponses = await addressBookQuery({
			url: addressBook.url,
			props: {
				[`d:getetag`]: {},
				[`card:address-data`]: {}
			},
			depth: "1",
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		});
	}
	const filteredInitialResponses = objectUrls ? [] : initialResponses.flatMap((res) => {
		if (typeof res.href !== "string" || res.href.trim().length === 0) return [];
		if (hasOwn(res.props?.resourcetype ?? {}, "collection")) return [];
		const fullUrl = new URL(res.href, collectionBaseUrl).href;
		if (getDAVUrlKey(fullUrl, addressBook.url) === collectionUrlKey) return [];
		return urlFilter(fullUrl) ? [{
			res,
			fullUrl
		}] : [];
	});
	const vcardUrls = (objectUrls ? objectUrls.filter((url) => typeof url === "string" && url.trim().length > 0).map((url) => new URL(url, collectionBaseUrl).href).filter((url) => getDAVUrlKey(url, addressBook.url) !== collectionUrlKey).filter(urlFilter) : filteredInitialResponses.map(({ fullUrl }) => fullUrl)).map((url) => {
		const parsedUrl = new URL(url);
		return `${parsedUrl.pathname}${parsedUrl.search}`;
	});
	const targetUrls = new Set(vcardUrls.map((url) => getDAVUrlKey(url, addressBook.url)));
	let vCardResults = [];
	if (vcardUrls.length > 0) {
		if (!useMultiGet && !objectUrls) vCardResults = filteredInitialResponses.map(({ res }) => res);
		else if (useMultiGet) vCardResults = await addressBookMultiGet({
			url: addressBook.url,
			props: {
				[`d:getetag`]: {},
				[`card:address-data`]: {}
			},
			objectUrls: vcardUrls,
			depth: "1",
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		});
		else {
			vCardResults = await addressBookQuery({
				url: addressBook.url,
				props: {
					[`d:getetag`]: {},
					[`card:address-data`]: {}
				},
				depth: "1",
				headers: excludeHeaders(headers, headersToExclude),
				headersToExclude,
				fetchOptions,
				fetch: fetchOverride
			});
			vCardResults = vCardResults.filter((res) => !!res.href && targetUrls.has(getDAVUrlKey(res.href, addressBook.url)));
		}
	}
	assertDAVObjectResponses(vCardResults, "addressData", vcardUrls, addressBook.url, "VCard fetch failed");
	return vCardResults.map((res) => ({
		url: new URL(res.href ?? "", ensureTrailingSlash(addressBook.url)).href,
		etag: getDAVText(res.props?.getetag),
		data: res.props?.addressData?._cdata ?? res.props?.addressData
	}));
};
const createVCard = async (params) => {
	const { addressBook, vCardString, filename, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return createObject({
		url: getObjectUrl(addressBook.url, filename),
		data: vCardString,
		headers: excludeHeaders({
			"content-type": "text/vcard; charset=utf-8",
			"If-None-Match": "*",
			...headers
		}, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const updateVCard = async (params) => {
	const { vCard, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return updateObject({
		url: vCard.url,
		data: vCard.data,
		etag: vCard.etag,
		headers: excludeHeaders({
			"content-type": "text/vcard; charset=utf-8",
			...headers
		}, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const deleteVCard = async (params) => {
	const { vCard, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return deleteObject({
		url: vCard.url,
		etag: vCard.etag,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
//#endregion
//#region src/calendar.ts
var calendar_exports = /* @__PURE__ */ __exportAll({
	calendarMultiGet: () => calendarMultiGet,
	calendarQuery: () => calendarQuery,
	createCalendarObject: () => createCalendarObject,
	deleteCalendarObject: () => deleteCalendarObject,
	fetchCalendarObjects: () => fetchCalendarObjects,
	fetchCalendarUserAddresses: () => fetchCalendarUserAddresses,
	fetchCalendars: () => fetchCalendars,
	freeBusyQuery: () => freeBusyQuery,
	makeCalendar: () => makeCalendar,
	syncCalendars: () => syncCalendars,
	syncCalendarsDetailed: () => syncCalendarsDetailed,
	updateCalendarObject: () => updateCalendarObject
});
const debug$4 = (0, debug.default)("tsdav:calendar");
const ISO_8601 = /^\d{4}(-\d\d(-\d\d(T\d\d:\d\d(:\d\d)?(\.\d+)?(([+-]\d\d:\d\d)|Z)?)?)?)?$/i;
const ISO_8601_FULL = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(([+-]\d\d:\d\d)|Z)?$/i;
/**
* Validate a time-range input: both endpoints must be ISO-8601 shaped AND
* parse to a real Date (so values like `0000-13-99` get rejected).
*/
const validateTimeRange = (timeRange) => {
	const { start, end } = timeRange;
	if (!(ISO_8601.test(start) && ISO_8601.test(end) || ISO_8601_FULL.test(start) && ISO_8601_FULL.test(end))) throw new Error("invalid timeRange format, not in ISO8601");
	if (Number.isNaN(new Date(start).getTime()) || Number.isNaN(new Date(end).getTime())) throw new Error("invalid timeRange: start or end is not a valid date");
	if (new Date(start).getTime() >= new Date(end).getTime()) throw new Error("invalid timeRange: start must be before end");
};
const extractComponentNames = (compSet) => {
	let names = [];
	if (Array.isArray(compSet)) names = compSet.map((sc) => sc?._attributes?.name);
	else if (compSet && typeof compSet === "object") names = [compSet._attributes?.name];
	return names.filter((n) => typeof n === "string" && n.length > 0);
};
const fetchCalendarUserAddresses = async (params) => {
	const { account, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requiredFields = ["principalUrl", "rootUrl"];
	if (!hasFields(account, requiredFields)) throw new Error(`account must have ${findMissingFieldNames(account, requiredFields)} before fetchUserAddresses`);
	debug$4(`Fetch user addresses from ${account.principalUrl}`);
	const responses = await propfind({
		url: account.principalUrl,
		props: { [`c:calendar-user-address-set`]: {} },
		depth: "0",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const matched = findDepthZeroResponse(responses, account.principalUrl);
	if (!matched || !matched.ok || matched.raw != null && !matched.raw.multistatus) throw new Error("cannot find calendarUserAddresses");
	const rawHrefs = matched?.props?.calendarUserAddressSet?.href;
	let hrefArray = [];
	if (Array.isArray(rawHrefs)) hrefArray = rawHrefs;
	else if (rawHrefs) hrefArray = [rawHrefs];
	const addresses = hrefArray.map((h) => getDAVText(h)?.trim()).filter((h) => typeof h === "string" && h.length > 0);
	debug$4(`Fetched calendar user addresses ${addresses}`);
	return addresses;
};
const calendarQuery = async (params) => {
	const { url, props, filters, timezone, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return collectionQuery({
		url,
		body: { "calendar-query": cleanupFalsy({
			_attributes: getDAVAttribute([
				"urn:ietf:params:xml:ns:caldav",
				"http://calendarserver.org/ns/",
				"http://apple.com/ns/ical/",
				"DAV:"
			]),
			[`d:prop`]: props,
			filter: filters,
			timezone
		}) },
		defaultNamespace: "c",
		depth,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const calendarMultiGet = async (params) => {
	const { url, props, objectUrls, filters, timezone, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return collectionQuery({
		url,
		body: { "calendar-multiget": cleanupFalsy({
			_attributes: getDAVAttribute(["DAV:", "urn:ietf:params:xml:ns:caldav"]),
			[`d:prop`]: props,
			[`d:href`]: objectUrls,
			filter: filters,
			timezone
		}) },
		defaultNamespace: "c",
		depth,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const makeCalendar = async (params) => {
	const { url, props, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return davRequest({
		url,
		init: {
			method: "MKCALENDAR",
			headers: excludeHeaders(cleanupFalsy({
				depth,
				...headers
			}), headersToExclude),
			namespace: "d",
			body: { [`c:mkcalendar`]: {
				_attributes: getDAVAttribute([
					"DAV:",
					"urn:ietf:params:xml:ns:caldav",
					"http://apple.com/ns/ical/"
				]),
				set: { prop: props }
			} }
		},
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const fetchCalendars = async (params) => {
	const { headers, account, props: customProps, projectedProps, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params ?? {};
	const requiredFields = ["homeUrl", "rootUrl"];
	if (!account || !hasFields(account, requiredFields)) {
		if (!account) throw new Error("no account for fetchCalendars");
		throw new Error(`account must have ${findMissingFieldNames(account, requiredFields)} before fetchCalendars`);
	}
	const res = await propfind({
		url: account.homeUrl,
		props: {
			...customProps ?? {
				[`c:calendar-description`]: {},
				[`c:calendar-timezone`]: {},
				[`d:displayname`]: {},
				[`ca:calendar-color`]: {},
				[`cs:getctag`]: {},
				[`d:resourcetype`]: {},
				[`c:supported-calendar-component-set`]: {},
				[`d:sync-token`]: {}
			},
			[`d:resourcetype`]: {},
			[`c:supported-calendar-component-set`]: {}
		},
		depth: "1",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	assertDAVDiscovery(res, "Calendar discovery failed");
	return Promise.all(res.filter((r) => Object.keys(r.props?.resourcetype ?? {}).includes("calendar")).filter((rc) => {
		const components = extractComponentNames(rc.props?.supportedCalendarComponentSet?.comp);
		return components.length === 0 || components.some((c) => Object.values(ICALObjects).includes(c));
	}).map((rs) => {
		const compSet = rs.props?.supportedCalendarComponentSet?.comp;
		const projectedEntries = Object.entries(rs.props ?? {}).filter(([key]) => projectedProps?.[key]);
		return {
			description: getDAVText(rs.props?.calendarDescription) ?? "",
			timezone: getDAVText(rs.props?.calendarTimezone) ?? "",
			url: new URL(rs.href ?? "", ensureTrailingSlash(account.homeUrl ?? "")).href,
			ctag: getDAVText(rs.props?.getctag),
			calendarColor: getDAVText(rs.props?.calendarColor),
			displayName: getDAVText(rs.props?.displayname),
			components: extractComponentNames(compSet),
			resourcetype: Object.keys(rs.props?.resourcetype ?? {}).filter((key) => !key.startsWith("_")),
			syncToken: getDAVText(rs.props?.syncToken),
			...projectedProps && projectedEntries.length > 0 ? { projectedProps: Object.fromEntries(projectedEntries) } : {}
		};
	}).map(async (cal) => ({
		...cal,
		reports: await supportedReportSet({
			collection: cal,
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		})
	})));
};
const fetchCalendarObjects = async (params) => {
	const { calendar, objectUrls, filters: customFilters, timeRange, headers, expand, urlFilter = (url) => Boolean(url?.includes(".ics")), useMultiGet = true, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	if (expand && !timeRange) throw new Error("timeRange is required when expand is true");
	if (timeRange) validateTimeRange(timeRange);
	debug$4(`Fetching calendar objects from ${calendar?.url}`);
	const requiredFields = ["url"];
	if (!calendar || !hasFields(calendar, requiredFields)) {
		if (!calendar) throw new Error("cannot fetchCalendarObjects for undefined calendar");
		throw new Error(`calendar must have ${findMissingFieldNames(calendar, requiredFields)} before fetchCalendarObjects`);
	}
	const filters = customFilters ?? [{ "comp-filter": {
		_attributes: { name: "VCALENDAR" },
		"comp-filter": {
			_attributes: { name: "VEVENT" },
			...timeRange ? { "time-range": { _attributes: {
				start: `${new Date(timeRange.start).toISOString().slice(0, 19).replace(/[-:.]/g, "")}Z`,
				end: `${new Date(timeRange.end).toISOString().slice(0, 19).replace(/[-:.]/g, "")}Z`
			} } } : {}
		}
	} }];
	const calendarUrlKey = getDAVUrlKey(calendar.url, calendar.url);
	const calendarBaseUrl = ensureTrailingSlash(calendar.url);
	const expandProps = expand && timeRange ? { [`c:expand`]: { _attributes: {
		start: `${new Date(timeRange.start).toISOString().slice(0, 19).replace(/[-:.]/g, "")}Z`,
		end: `${new Date(timeRange.end).toISOString().slice(0, 19).replace(/[-:.]/g, "")}Z`
	} } } : {};
	let initialResponses = [];
	if (!objectUrls) initialResponses = await calendarQuery({
		url: calendar.url,
		props: {
			[`d:getetag`]: {},
			...expand && timeRange || !useMultiGet ? { [`c:calendar-data`]: expandProps } : {}
		},
		filters,
		depth: "1",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const filteredInitialResponses = objectUrls ? [] : initialResponses.flatMap((res) => {
		if (typeof res.href !== "string" || res.href.trim().length === 0) return [];
		if (hasOwn(res.props?.resourcetype ?? {}, "collection")) return [];
		const fullUrl = new URL(res.href, calendarBaseUrl).href;
		if (getDAVUrlKey(fullUrl, calendar.url) === calendarUrlKey) return [];
		return urlFilter(fullUrl) ? [{
			res,
			fullUrl
		}] : [];
	});
	const calendarObjectUrls = (objectUrls ? objectUrls.filter((url) => typeof url === "string" && url.trim().length > 0).map((url) => new URL(url, calendarBaseUrl).href).filter((url) => getDAVUrlKey(url, calendar.url) !== calendarUrlKey).filter(urlFilter) : filteredInitialResponses.map(({ fullUrl }) => fullUrl)).map((url) => {
		const parsedUrl = new URL(url);
		return `${parsedUrl.pathname}${parsedUrl.search}`;
	});
	const targetUrls = new Set(calendarObjectUrls.map((url) => getDAVUrlKey(url, calendar.url)));
	let calendarObjectResults = [];
	if (calendarObjectUrls.length > 0) {
		if ((expand || !useMultiGet) && !objectUrls) calendarObjectResults = filteredInitialResponses.map(({ res }) => res);
		else if (!useMultiGet) {
			calendarObjectResults = await calendarQuery({
				url: calendar.url,
				props: {
					[`d:getetag`]: {},
					[`c:calendar-data`]: expandProps
				},
				filters,
				depth: "1",
				headers: excludeHeaders(headers, headersToExclude),
				headersToExclude,
				fetchOptions,
				fetch: fetchOverride
			});
			calendarObjectResults = calendarObjectResults.filter((res) => {
				if (typeof res.href !== "string" || res.href.trim().length === 0) return false;
				const fullUrl = new URL(res.href, calendarBaseUrl).href;
				return targetUrls.has(getDAVUrlKey(fullUrl, calendar.url));
			});
		} else calendarObjectResults = await calendarMultiGet({
			url: calendar.url,
			props: {
				[`d:getetag`]: {},
				[`c:calendar-data`]: expandProps
			},
			objectUrls: calendarObjectUrls,
			depth: "1",
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		});
	}
	assertDAVObjectResponses(calendarObjectResults, "calendarData", calendarObjectUrls, calendar.url, "Calendar object fetch failed");
	return calendarObjectResults.map((res) => ({
		url: new URL(res.href ?? "", ensureTrailingSlash(calendar.url)).href,
		etag: getDAVText(res.props?.getetag),
		data: res.props?.calendarData?._cdata ?? res.props?.calendarData
	}));
};
const createCalendarObject = async (params) => {
	const { calendar, iCalString, filename, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return createObject({
		url: getObjectUrl(calendar.url, filename),
		data: iCalString,
		headers: excludeHeaders({
			"content-type": "text/calendar; charset=utf-8",
			"If-None-Match": "*",
			...headers
		}, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const updateCalendarObject = async (params) => {
	const { calendarObject, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return updateObject({
		url: calendarObject.url,
		data: calendarObject.data,
		etag: calendarObject.etag,
		headers: excludeHeaders({
			"content-type": "text/calendar; charset=utf-8",
			...headers
		}, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const deleteCalendarObject = async (params) => {
	const { calendarObject, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return deleteObject({
		url: calendarObject.url,
		etag: calendarObject.etag,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
/**
* Sync remote calendars to local
*/
const syncCalendars = async (params) => {
	const { oldCalendars, account, detailedResult, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	if (!account) throw new Error("Must have account before syncCalendars");
	const localCalendars = oldCalendars ?? account.calendars ?? [];
	const remoteCalendars = await fetchCalendars({
		account,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const baseUrl = account.rootUrl ?? account.homeUrl ?? account.serverUrl;
	const localByUrl = new Map(localCalendars.map((cal) => [getDAVUrlKey(cal.url, baseUrl), cal]));
	const remoteByUrl = new Map(remoteCalendars.map((cal) => [getDAVUrlKey(cal.url, baseUrl), cal]));
	const created = remoteCalendars.filter((cal) => !localByUrl.has(getDAVUrlKey(cal.url, baseUrl)));
	const updated = [];
	const unchanged = [];
	const deleted = [];
	for (const local of localCalendars) {
		const remote = remoteByUrl.get(getDAVUrlKey(local.url, baseUrl));
		if (!remote) deleted.push(local);
		else if (!remote.syncToken && !remote.ctag || remote.syncToken && remote.syncToken !== local.syncToken || remote.ctag && remote.ctag !== local.ctag) updated.push({
			local,
			remote
		});
		else unchanged.push(local);
	}
	debug$4(`updated calendars: ${updated.map(({ remote }) => remote.displayName)}`);
	const updatedWithObjects = await Promise.all(updated.map(async ({ local, remote }) => {
		const fetchObjects = async (fetchParams) => {
			if (!fetchParams) return [];
			const { collection, ...requestParams } = fetchParams;
			return fetchCalendarObjects({
				...requestParams,
				calendar: collection,
				filters: { "comp-filter": { _attributes: { name: "VCALENDAR" } } },
				urlFilter: (url) => getDAVUrlKey(url, collection.url) !== getDAVUrlKey(collection.url, collection.url)
			});
		};
		const usesWebdavSync = Boolean(remote.reports?.includes("syncCollection"));
		const collection = {
			...remote,
			ctag: !usesWebdavSync && remote.syncToken && remote.syncToken !== local.syncToken && remote.ctag === local.ctag ? void 0 : local.ctag,
			syncToken: local.syncToken,
			objects: local.objects,
			objectMultiGet: calendarMultiGet,
			fetchObjects
		};
		const { objectMultiGet: _objectMultiGet, fetchObjects: _fetchObjects, ...synced } = await smartCollectionSync({
			collection,
			detailedResult: false,
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			account,
			fetchOptions,
			fetch: fetchOverride
		});
		return {
			...synced,
			ctag: usesWebdavSync ? remote.ctag ?? synced.ctag : synced.ctag ?? remote.ctag,
			syncToken: usesWebdavSync ? synced.syncToken : remote.syncToken ?? synced.syncToken
		};
	}));
	return detailedResult ? {
		created,
		updated: updatedWithObjects,
		deleted
	} : [
		...unchanged,
		...created,
		...updatedWithObjects
	];
};
const syncCalendarsDetailed = async (params) => syncCalendars({
	...params,
	detailedResult: true
});
const freeBusyQuery = async (params) => {
	const { url, timeRange, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	if (!timeRange) throw new Error("timeRange is required");
	validateTimeRange(timeRange);
	const response = (await collectionQuery({
		url,
		body: { "free-busy-query": cleanupFalsy({
			_attributes: getDAVAttribute(["urn:ietf:params:xml:ns:caldav"]),
			[`c:time-range`]: { _attributes: {
				start: `${new Date(timeRange.start).toISOString().slice(0, 19).replace(/[-:.]/g, "")}Z`,
				end: `${new Date(timeRange.end).toISOString().slice(0, 19).replace(/[-:.]/g, "")}Z`
			} }
		}) },
		defaultNamespace: "c",
		depth,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	}))[0];
	if (!response) throw new Error("freeBusyQuery returned no response");
	return response;
};
//#endregion
//#region src/util/md5.ts
/**
* MD5 message digest (RFC 1321), returning a lowercase hex string.
*
* HTTP Digest authentication still defaults to MD5, but WebCrypto does not
* implement it. This small implementation keeps Digest auth portable across
* Node.js, browsers, Bun, Deno and Workers without adding a dependency.
* It is only used for the Digest handshake, never for anything that needs
* collision resistance.
*/
const SHIFTS = [
	[
		7,
		12,
		17,
		22
	],
	[
		5,
		9,
		14,
		20
	],
	[
		4,
		11,
		16,
		23
	],
	[
		6,
		10,
		15,
		21
	]
];
const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32));
const toHex$1 = (word) => {
	let hex = "";
	for (let i = 0; i < 4; i += 1) hex += (word >>> i * 8 & 255).toString(16).padStart(2, "0");
	return hex;
};
const md5 = (input) => {
	const bytes = new TextEncoder().encode(input);
	const paddedLength = (bytes.length + 8 >>> 6) + 1 << 6;
	const buffer = new Uint8Array(paddedLength);
	buffer.set(bytes);
	buffer[bytes.length] = 128;
	const view = new DataView(buffer.buffer);
	const bitLength = bytes.length * 8;
	view.setUint32(paddedLength - 8, bitLength >>> 0, true);
	view.setUint32(paddedLength - 4, Math.floor(bitLength / 2 ** 32), true);
	let a0 = 1732584193;
	let b0 = 4023233417;
	let c0 = 2562383102;
	let d0 = 271733878;
	for (let offset = 0; offset < paddedLength; offset += 64) {
		let a = a0;
		let b = b0;
		let c = c0;
		let d = d0;
		for (let i = 0; i < 64; i += 1) {
			let f;
			let g;
			if (i < 16) {
				f = b & c | ~b & d;
				g = i;
			} else if (i < 32) {
				f = d & b | ~d & c;
				g = (5 * i + 1) % 16;
			} else if (i < 48) {
				f = b ^ c ^ d;
				g = (3 * i + 5) % 16;
			} else {
				f = c ^ (b | ~d);
				g = 7 * i % 16;
			}
			const sum = a + f + K[i] + view.getUint32(offset + g * 4, true) | 0;
			const shift = SHIFTS[i >>> 4][i % 4];
			a = d;
			d = c;
			c = b;
			b = b + (sum << shift | sum >>> 32 - shift) | 0;
		}
		a0 = a0 + a | 0;
		b0 = b0 + b | 0;
		c0 = c0 + c | 0;
		d0 = d0 + d | 0;
	}
	return toHex$1(a0) + toHex$1(b0) + toHex$1(c0) + toHex$1(d0);
};
//#endregion
//#region src/util/digestAuth.ts
const debug$3 = (0, debug.default)("tsdav:digestAuth");
const TOKEN = /[!#$%&'*+.^_`|~0-9A-Za-z-]+/y;
/**
* Parse a `WWW-Authenticate` header value into its challenges. `fetch` joins
* repeated headers with ", ", so one value can hold several challenges.
*/
const parseAuthenticateHeader = (value) => {
	const challenges = [];
	let current;
	let pos = 0;
	const skip = (chars) => {
		while (pos < value.length && chars.test(value[pos])) pos += 1;
	};
	while (pos < value.length) {
		skip(/[\s,]/);
		TOKEN.lastIndex = pos;
		const token = TOKEN.exec(value)?.[0];
		if (!token) {
			pos += 1;
			continue;
		}
		pos += token.length;
		skip(/\s/);
		if (value[pos] !== "=") {
			current = {
				scheme: token.toLowerCase(),
				params: {}
			};
			challenges.push(current);
			continue;
		}
		pos += 1;
		skip(/\s/);
		let paramValue = "";
		if (value[pos] === "\"") {
			pos += 1;
			while (pos < value.length && value[pos] !== "\"") {
				if (value[pos] === "\\") pos += 1;
				paramValue += value[pos] ?? "";
				pos += 1;
			}
			pos += 1;
		} else while (pos < value.length && !/[\s,]/.test(value[pos])) {
			paramValue += value[pos];
			pos += 1;
		}
		if (current) current.params[token.toLowerCase()] = paramValue;
	}
	return challenges;
};
const SUPPORTED_ALGORITHMS = [
	"SHA-256",
	"SHA-256-SESS",
	"MD5",
	"MD5-SESS"
];
const toDigestChallenge = (params) => {
	const algorithm = (params.algorithm ?? "MD5").toUpperCase();
	if (params.realm == null || !params.nonce || !SUPPORTED_ALGORITHMS.includes(algorithm)) return;
	const qopOptions = params.qop?.split(",").map((qop) => qop.trim().toLowerCase());
	if (qopOptions && !qopOptions.includes("auth")) return;
	if (!qopOptions && algorithm.endsWith("-SESS")) return;
	return {
		realm: params.realm,
		nonce: params.nonce,
		opaque: params.opaque,
		domain: params.domain,
		qop: qopOptions ? "auth" : void 0,
		algorithm,
		stale: params.stale?.toLowerCase() === "true"
	};
};
/**
* Pick the strongest supported Digest challenge from a `WWW-Authenticate`
* value. Returns undefined when there is none, or when `unlessBasic` is set
* and the server also accepts Basic.
*/
const selectDigestChallenge = (header, { unlessBasic = false, allowSHA256 = true } = {}) => {
	const challenges = parseAuthenticateHeader(header ?? "");
	if (unlessBasic && challenges.some(({ scheme }) => scheme === "basic")) return;
	return challenges.filter(({ scheme }) => scheme === "digest").map(({ params }) => toDigestChallenge(params)).filter((challenge) => challenge != null).filter((challenge) => allowSHA256 || !challenge.algorithm.startsWith("SHA")).sort((a, b) => SUPPORTED_ALGORITHMS.indexOf(a.algorithm) - SUPPORTED_ALGORITHMS.indexOf(b.algorithm))[0];
};
const toHex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
/**
* Thrown when a server has to be answered with Digest but the runtime has no
* WebCrypto. It is a property of the runtime, not of the URL that was asked,
* so callers that fall back to another URL on a failed request must rethrow it.
*/
var DigestUnsupportedError = class extends Error {
	constructor() {
		super("tsdav: Digest authentication requires the WebCrypto API (globalThis.crypto), available in Node.js >= 19, browsers, Bun and Deno. On Node.js 18, assign webcrypto from node:crypto to globalThis.crypto.");
		this.name = "DigestUnsupportedError";
	}
};
const getCrypto = (algorithm) => {
	const { crypto } = globalThis;
	if (!crypto?.getRandomValues || algorithm?.startsWith("SHA") && !crypto.subtle) throw new DigestUnsupportedError();
	return crypto;
};
const hash = async (algorithm, data) => algorithm.startsWith("MD5") ? md5(data) : toHex(new Uint8Array(await getCrypto(algorithm).subtle.digest("SHA-256", new TextEncoder().encode(data))));
const quote = (value) => `"${value.replace(/["\\]/g, "\\$&")}"`;
const usernameField = (username) => /^[\x20-\x7e]*$/.test(username) ? `username=${quote(username)}` : `username*=UTF-8''${encodeURIComponent(username).replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)}`;
/**
* Compute the `Authorization` header value for one request (RFC 7616 §3.4;
* RFC 2069 form when the challenge carries no qop).
*/
const buildDigestAuthorization = async (params) => {
	const { challenge, username, password, method, uri, cnonce } = params;
	const { realm, nonce, qop, algorithm } = challenge;
	const nc = params.nc.toString(16).padStart(8, "0");
	let ha1 = await hash(algorithm, `${username}:${realm}:${password}`);
	if (algorithm.endsWith("-SESS")) ha1 = await hash(algorithm, `${ha1}:${nonce}:${cnonce}`);
	const ha2 = await hash(algorithm, `${method}:${uri}`);
	const response = await hash(algorithm, qop ? `${ha1}:${nonce}:${nc}:${cnonce}:${qop}:${ha2}` : `${ha1}:${nonce}:${ha2}`);
	return `Digest ${[
		usernameField(username),
		`realm=${quote(realm)}`,
		`uri=${quote(uri)}`,
		`algorithm=${algorithm.replace("-SESS", "-sess")}`,
		`nonce=${quote(nonce)}`,
		...qop ? [
			`nc=${nc}`,
			`cnonce=${quote(cnonce)}`,
			`qop=${qop}`
		] : [],
		`response=${quote(response)}`,
		...challenge.opaque != null ? [`opaque=${quote(challenge.opaque)}`] : []
	].join(", ")}`;
};
const createCnonce = () => toHex(getCrypto().getRandomValues(/* @__PURE__ */ new Uint8Array(16)));
const toURL = (input) => {
	if (input instanceof URL) return input;
	if (typeof input !== "string") return void 0;
	try {
		return new URL(input);
	} catch {
		return;
	}
};
const isReplayable = (body) => body == null || typeof body !== "object" || !(typeof body.getReader === "function" || Symbol.asyncIterator in body);
const MAX_REDIRECTS = 20;
const REDIRECT_STATUSES = [
	301,
	302,
	303,
	307,
	308
];
const BODY_HEADERS = [
	"content-encoding",
	"content-language",
	"content-location",
	"content-type"
];
/**
* The request fetch makes for the next hop of a redirect: a 303 (and a 301 or
* 302 after POST) turns into a GET without body and body headers, every other
* redirect keeps method and body.
*/
const redirectInit = (status, init) => {
	const method = (init.method ?? "GET").toUpperCase();
	if (status === 303 && method !== "GET" && method !== "HEAD" || (status === 301 || status === 302) && method === "POST") {
		const headers = new Headers(init.headers);
		for (const name of BODY_HEADERS) headers.delete(name);
		return {
			...init,
			method: "GET",
			body: void 0,
			headers
		};
	}
	return init;
};
const withoutAuthorization = (init) => {
	const headers = new Headers(init.headers);
	headers.delete("authorization");
	return {
		...init,
		headers
	};
};
const protectionScopes = (challenge, url) => {
	if (!challenge.domain?.trim()) return [`${url.origin}/`];
	return challenge.domain.trim().split(/\s+/).flatMap((scope) => {
		try {
			if (!scope.startsWith("/") && !/^[a-z][a-z\d+.-]*:/i.test(scope)) return [];
			const target = new URL(scope, `${url.origin}/`);
			target.hash = "";
			return target.origin === url.origin ? [target.href] : [];
		} catch {
			return [];
		}
	});
};
const matchesScope = (url, scope) => {
	const scopeUrl = new URL(scope);
	if (url.origin !== scopeUrl.origin) return false;
	const scopePath = scopeUrl.pathname;
	if (scopeUrl.search) return url.pathname === scopePath && url.search === scopeUrl.search;
	if (scopePath === "/") return true;
	if (scopePath.endsWith("/")) return url.pathname.startsWith(scopePath);
	return url.pathname === scopePath || url.pathname.startsWith(`${scopePath}/`);
};
const createDigestAuthState = (active = true) => ({
	active,
	challenges: /* @__PURE__ */ new Map()
});
/**
* Wrap `fetch` with Digest authentication.
*
* - Once a challenge is known for an origin, requests carry a fresh
*   `Authorization` header up front (incrementing `nc`).
* - A 401 with a Digest challenge is answered by exactly one retry; this also
*   covers an expired (`stale=true`) nonce. A 401 on that retry is returned to
*   the caller as a credentials error.
* - With an inactive `state` (Basic auth), the wrapper passes requests through
*   and only switches to Digest when a 401 offers Digest and no Basic. It never
*   falls back from Digest to Basic.
* - While Digest is active, redirects are followed by the wrapper, because the
*   `Authorization` header is bound to the request URI. Credentials are only
*   sent to the origin of the original request. A caller's `redirect: 'manual'`
*   or `'error'` is passed through to `fetch` unchanged.
*
* Requests that start in parallel before a challenge is known each get their
* own 401 first; a client's login caches the challenge before that happens.
*/
const createDigestFetch = (params) => {
	const { credentials, fetch: fetchOverride } = params;
	const requestFetch = fetchOverride ?? fetch;
	const state = params.state ?? createDigestAuthState();
	const findSession = (url) => {
		const sessions = state.challenges.get(url.origin);
		if (!sessions) return void 0;
		let best;
		let bestLength = -1;
		for (const session of sessions) for (const scope of session.scopes) if (matchesScope(url, scope) && scope.length > bestLength) {
			best = session;
			bestLength = scope.length;
		}
		return best;
	};
	const authorize = async (init, url, method, uri, explicitSession) => {
		const entry = explicitSession ?? findSession(url);
		if (!entry) return withoutAuthorization(init);
		entry.nc += 1;
		const { challenge, nc } = entry;
		const authorization = await buildDigestAuthorization({
			challenge,
			username: credentials.username ?? "",
			password: credentials.password ?? "",
			method,
			uri,
			nc,
			cnonce: challenge.algorithm.endsWith("-SESS") ? entry.cnonce : createCnonce()
		});
		const headers = new Headers(init.headers);
		headers.set("authorization", authorization);
		return {
			...init,
			headers
		};
	};
	const acceptChallenge = (response, url) => {
		const header = response.headers.get("www-authenticate");
		const options = { unlessBasic: !state.active };
		const challenge = !globalThis.crypto?.subtle && selectDigestChallenge(header, {
			...options,
			allowSHA256: false
		}) || selectDigestChallenge(header, options);
		if (!challenge) return;
		try {
			getCrypto(challenge.algorithm);
		} catch (err) {
			if (!state.active && err instanceof DigestUnsupportedError) return void 0;
			throw err;
		}
		if (!state.active) {
			debug$3("Server only offers Digest authentication, switching from Basic");
			state.active = true;
		}
		debug$3(`Digest challenge received for ${url.origin}${challenge.stale ? " (stale nonce)" : ""}`);
		const sessions = state.challenges.get(url.origin) ?? [];
		const scopes = protectionScopes(challenge, url);
		const known = sessions.find((session) => session.challenge.realm === challenge.realm && session.challenge.algorithm === challenge.algorithm && session.challenge.nonce === challenge.nonce);
		const nextSession = known ? Object.assign(known, {
			challenge,
			scopes
		}) : {
			challenge,
			scopes,
			nc: 0,
			cnonce: createCnonce()
		};
		state.challenges.set(url.origin, [nextSession, ...sessions.filter((session) => session !== nextSession && session.challenge.realm !== challenge.realm)]);
		return nextSession;
	};
	const request = async (input, init, url, retry, explicitSession) => {
		const method = (init.method ?? "GET").toUpperCase();
		const uri = `${url.pathname}${url.search}`;
		const response = await requestFetch(input, await authorize(init, url, method, uri, explicitSession));
		if (response.status !== 401 || !retry || !isReplayable(init.body)) return response;
		const challengedSession = acceptChallenge(response, url);
		if (!challengedSession) return response;
		await response.body?.cancel().catch(() => void 0);
		return requestFetch(input, await authorize(init, url, method, uri, challengedSession));
	};
	return async (input, init = {}) => {
		const url = toURL(input);
		if (!url) return requestFetch(input, init);
		if (state.active) init = {
			...init,
			credentials: init.credentials ?? "omit"
		};
		let challengedSession;
		if (!state.active) {
			const response = await requestFetch(input, init);
			const responseUrl = toURL(response.url ?? "") ?? url;
			if (response.status !== 401 || !isReplayable(init.body) || responseUrl.origin !== url.origin) return response;
			challengedSession = acceptChallenge(response, responseUrl);
			if (!challengedSession) return response;
			await response.body?.cancel().catch(() => void 0);
			init = {
				...init,
				credentials: init.credentials ?? "omit"
			};
			const finalUrl = responseUrl;
			if (finalUrl.href !== url.href) {
				const method = (init.method ?? "GET").toUpperCase();
				if (method !== "GET" && method !== "HEAD") throw new TypeError("tsdav: Digest negotiation after an automatic redirect requires the final DAV URL. Set serverUrl and collection URLs to their canonical locations.");
				return request(finalUrl.href, {
					...init,
					redirect: "error"
				}, finalUrl, false, challengedSession);
			}
		}
		if ((init.redirect ?? "follow") !== "follow" || !isReplayable(init.body)) return request(input, init, url, !challengedSession, challengedSession);
		let target = input;
		let targetUrl = url;
		let targetInit = {
			...init,
			redirect: "manual"
		};
		let leftOrigin = false;
		for (let redirects = 0;; redirects += 1) {
			const response = leftOrigin ? await requestFetch(target, targetInit) : await request(target, targetInit, targetUrl, !challengedSession, challengedSession);
			challengedSession = void 0;
			if (response.type === "opaqueredirect") {
				const method = (targetInit.method ?? "GET").toUpperCase();
				if (method !== "GET" && method !== "HEAD") throw new TypeError("tsdav: Digest authentication cannot safely follow an opaque browser redirect for this method. Use the final DAV URL, including its trailing slash.");
				const resolved = await requestFetch(target, {
					...withoutAuthorization(targetInit),
					redirect: "follow"
				});
				const finalUrl = toURL(resolved.url);
				if (!finalUrl || finalUrl.origin !== url.origin || leftOrigin || resolved.status !== 401) return resolved;
				const resolvedSession = acceptChallenge(resolved, finalUrl);
				if (!resolvedSession) return resolved;
				await resolved.body?.cancel().catch(() => void 0);
				return request(finalUrl.href, {
					...targetInit,
					redirect: "error"
				}, finalUrl, false, resolvedSession);
			}
			const location = response.headers.get("location");
			if (!REDIRECT_STATUSES.includes(response.status) || !location) return response;
			if (redirects === MAX_REDIRECTS) throw new TypeError("tsdav: too many redirects");
			await response.body?.cancel().catch(() => void 0);
			targetUrl = new URL(location, targetUrl);
			target = targetUrl.href;
			targetInit = redirectInit(response.status, targetInit);
			if (targetUrl.origin !== url.origin) {
				leftOrigin = true;
				targetInit = withoutAuthorization(targetInit);
			}
		}
	};
};
//#endregion
//#region src/account.ts
var account_exports = /* @__PURE__ */ __exportAll({
	createAccount: () => createAccount,
	fetchHomeUrl: () => fetchHomeUrl,
	fetchPrincipalUrl: () => fetchPrincipalUrl,
	serviceDiscovery: () => serviceDiscovery
});
const debug$2 = (0, debug.default)("tsdav:account");
const getCandidateRootUrls = (serverUrl, discoveredRootUrl) => {
	const candidates = [
		discoveredRootUrl,
		serverUrl,
		new URL("/", serverUrl).href
	];
	return candidates.filter((url, index) => candidates.indexOf(url) === index);
};
const serviceDiscovery = async (params) => {
	debug$2("Service discovery...");
	const { account, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requestFetch = fetchOverride ?? fetch;
	const endpoint = new URL(account.serverUrl);
	const { headers: fetchHeaders, ...fetchOptionsWithoutHeaders } = fetchOptions;
	const uri = new URL(`/.well-known/${account.accountType}`, endpoint);
	uri.protocol = endpoint.protocol ?? "http";
	const extractRedirect = (response) => {
		if (response.status >= 300 && response.status < 400) {
			const location = response.headers.get("Location");
			if (typeof location === "string" && location.length) {
				debug$2(`Service discovery redirected to ${location}`);
				return new URL(location, uri).href;
			}
		}
	};
	try {
		const redirectUrl = extractRedirect(await requestFetch(uri.href, {
			...fetchOptionsWithoutHeaders,
			method: "PROPFIND",
			headers: excludeHeaders(mergeHeaders({ "Content-Type": "text/xml;charset=UTF-8" }, headers, fetchHeaders), headersToExclude),
			body: `<?xml version="1.0" encoding="utf-8" ?>
<d:propfind xmlns:d="DAV:">
  <d:prop>
    <d:resourcetype/>
  </d:prop>
</d:propfind>`,
			redirect: "manual"
		}));
		if (redirectUrl) return redirectUrl;
	} catch (err) {
		if (err instanceof DigestUnsupportedError) throw err;
		debug$2(`Service discovery PROPFIND failed: ${err.stack}`);
	}
	try {
		const redirectUrl = extractRedirect(await requestFetch(uri.href, {
			...fetchOptionsWithoutHeaders,
			method: "GET",
			body: void 0,
			headers: excludeHeaders(mergeHeaders(headers, fetchHeaders), headersToExclude),
			redirect: "manual"
		}));
		if (redirectUrl) return redirectUrl;
	} catch (err) {
		if (err instanceof DigestUnsupportedError) throw err;
		debug$2(`Service discovery GET failed: ${err.stack}`);
	}
	return endpoint.href;
};
const extractHref = (raw) => {
	if (typeof raw === "string" && raw.trim().length > 0) return raw.trim();
	if (Array.isArray(raw)) {
		for (const item of raw) {
			const found = extractHref(item);
			if (found) return found;
		}
		return;
	}
	if (raw && typeof raw === "object") {
		if ("_cdata" in raw && typeof raw._cdata === "string") {
			const cdata = raw._cdata.trim();
			if (cdata.length > 0) return cdata;
		}
		if ("_text" in raw && typeof raw._text === "string") {
			const text = raw._text.trim();
			if (text.length > 0) return text;
		}
	}
};
const fetchPrincipalUrl = async (params) => {
	const { account, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requiredFields = ["rootUrl"];
	if (!hasFields(account, requiredFields)) throw new Error(`account must have ${findMissingFieldNames(account, requiredFields)} before fetchPrincipalUrl`);
	debug$2(`Fetching principal url from path ${account.rootUrl}`);
	const responses = await propfind({
		url: account.rootUrl,
		props: { [`d:current-user-principal`]: {} },
		depth: "0",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const response = findDepthZeroResponse(responses, account.rootUrl);
	if (!response?.ok || response.raw != null && !response.raw.multistatus) {
		debug$2(`Fetch principal url failed: ${response?.statusText ?? "empty response"}`);
		if (response?.status === 401) throw new Error(`Invalid credentials: PROPFIND ${account.rootUrl} returned 401 Unauthorized`);
		throw new Error("cannot find principalUrl");
	}
	const principalHref = extractHref(response.props?.currentUserPrincipal?.href);
	if (!principalHref) {
		debug$2("Fetch principal url failed: missing current-user-principal href");
		throw new Error("cannot find principalUrl");
	}
	debug$2(`Fetched principal url ${principalHref}`);
	return new URL(principalHref, ensureTrailingSlash(account.rootUrl)).href;
};
const fetchHomeUrl = async (params) => {
	const { account, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requiredFields = ["principalUrl", "rootUrl"];
	if (!hasFields(account, requiredFields)) throw new Error(`account must have ${findMissingFieldNames(account, requiredFields)} before fetchHomeUrl`);
	debug$2(`Fetch home url from ${account.principalUrl}`);
	const responses = await propfind({
		url: account.principalUrl,
		props: account.accountType === "caldav" ? { [`c:calendar-home-set`]: {} } : { [`card:addressbook-home-set`]: {} },
		depth: "0",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const matched = findDepthZeroResponse(responses, account.principalUrl);
	if (!matched || !matched.ok || matched.raw != null && !matched.raw.multistatus) {
		debug$2(`Fetch home url failed with status ${matched?.statusText} and error ${JSON.stringify(responses.map((r) => r.error))}`);
		throw new Error("cannot find homeUrl");
	}
	const homeHref = extractHref(account.accountType === "caldav" ? matched.props?.calendarHomeSet?.href : matched.props?.addressbookHomeSet?.href);
	if (!homeHref) {
		debug$2(`Fetch home url failed: server did not return a ${account.accountType === "caldav" ? "calendar-home-set" : "addressbook-home-set"} href`);
		throw new Error("cannot find homeUrl");
	}
	const result = new URL(homeHref, account.principalUrl).href;
	debug$2(`Fetched home url ${result}`);
	return result;
};
const createAccount = async (params) => {
	const { account, headers, loadCollections = false, loadObjects = false, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const newAccount = { ...account };
	const discoveredRootUrl = account.rootUrl ?? await serviceDiscovery({
		account,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	if (account.rootUrl) newAccount.rootUrl = account.rootUrl;
	else if (account.principalUrl) newAccount.rootUrl = discoveredRootUrl;
	else {
		const findPrincipalUrl = async (rootUrls, index = 0, lastPrincipalError) => {
			const rootUrl = rootUrls[index];
			if (!rootUrl) throw lastPrincipalError ?? /* @__PURE__ */ new Error("cannot find principalUrl");
			try {
				return {
					rootUrl,
					principalUrl: await fetchPrincipalUrl({
						account: {
							...newAccount,
							rootUrl
						},
						headers: excludeHeaders(headers, headersToExclude),
						headersToExclude,
						fetchOptions,
						fetch: fetchOverride
					})
				};
			} catch (err) {
				if (err instanceof DigestUnsupportedError) throw err;
				const isCredentialsError = lastPrincipalError?.message.startsWith("Invalid credentials");
				return findPrincipalUrl(rootUrls, index + 1, isCredentialsError ? lastPrincipalError : err);
			}
		};
		const { rootUrl, principalUrl } = await findPrincipalUrl(getCandidateRootUrls(account.serverUrl, discoveredRootUrl));
		newAccount.rootUrl = rootUrl;
		newAccount.principalUrl = principalUrl;
	}
	newAccount.principalUrl = account.principalUrl ?? newAccount.principalUrl ?? await fetchPrincipalUrl({
		account: newAccount,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	newAccount.homeUrl = account.homeUrl ?? await fetchHomeUrl({
		account: newAccount,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	if (loadCollections || loadObjects) {
		if (account.accountType === "caldav") newAccount.calendars = await fetchCalendars({
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			account: newAccount,
			fetchOptions,
			fetch: fetchOverride
		});
		else if (account.accountType === "carddav") newAccount.addressBooks = await fetchAddressBooks({
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			account: newAccount,
			fetchOptions,
			fetch: fetchOverride
		});
	}
	if (loadObjects) {
		if (account.accountType === "caldav" && newAccount.calendars) newAccount.calendars = await Promise.all(newAccount.calendars.map(async (cal) => ({
			...cal,
			objects: await fetchCalendarObjects({
				calendar: cal,
				filters: { "comp-filter": { _attributes: { name: "VCALENDAR" } } },
				urlFilter: (url) => getDAVUrlKey(url, cal.url) !== getDAVUrlKey(cal.url, cal.url),
				headers: excludeHeaders(headers, headersToExclude),
				headersToExclude,
				fetchOptions,
				fetch: fetchOverride
			})
		})));
		else if (account.accountType === "carddav" && newAccount.addressBooks) newAccount.addressBooks = await Promise.all(newAccount.addressBooks.map(async (addr) => ({
			...addr,
			objects: await fetchVCards({
				addressBook: addr,
				headers: excludeHeaders(headers, headersToExclude),
				headersToExclude,
				fetchOptions,
				fetch: fetchOverride
			})
		})));
	}
	return newAccount;
};
//#endregion
//#region src/util/tokenExpiry.ts
const EXPIRY_MARGIN_MS = 6e4;
/** Whether a token expiring at `expiration` (ms since epoch) can still be sent. */
const isTokenUnexpired = (expiration) => Date.now() < expiration - EXPIRY_MARGIN_MS;
/** Expiration timestamp for an OAuth `expires_in`, which some providers send as a string. */
const getTokenExpiration = (expiresIn) => {
	const seconds = typeof expiresIn === "string" && expiresIn.trim() !== "" ? Number(expiresIn) : expiresIn;
	return typeof seconds === "number" && Number.isFinite(seconds) && seconds > 0 ? Date.now() + seconds * 1e3 : void 0;
};
//#endregion
//#region src/util/authHelpers.ts
var authHelpers_exports = /* @__PURE__ */ __exportAll({
	defaultParam: () => defaultParam,
	fetchOauthTokens: () => fetchOauthTokens,
	getBasicAuthHeaders: () => getBasicAuthHeaders,
	getBearerAuthHeaders: () => getBearerAuthHeaders,
	getOauthHeaders: () => getOauthHeaders,
	refreshAccessToken: () => refreshAccessToken
});
const debug$1 = (0, debug.default)("tsdav:authHelper");
const BASE64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const NON_LATIN1_BASIC_AUTH_MESSAGE = "The string to be encoded contains characters outside of the Latin1 range.";
var InvalidCharacterError = class extends Error {
	constructor(message) {
		super(message);
		this.name = "InvalidCharacterError";
	}
};
const assertLatin1 = (charCode) => {
	if (charCode > 255) throw new InvalidCharacterError(NON_LATIN1_BASIC_AUTH_MESSAGE);
};
const encodeBase64 = (input) => {
	let output = "";
	let position = 0;
	while (position < input.length) {
		const first = input.charCodeAt(position);
		position += 1;
		assertLatin1(first);
		if (position === input.length) {
			output += BASE64_ALPHABET[Math.floor(first / 4)];
			output += `${BASE64_ALPHABET[first % 4 * 16]}==`;
			break;
		}
		const second = input.charCodeAt(position);
		position += 1;
		assertLatin1(second);
		if (position === input.length) {
			output += BASE64_ALPHABET[Math.floor(first / 4)];
			output += BASE64_ALPHABET[first % 4 * 16 + Math.floor(second / 16)];
			output += `${BASE64_ALPHABET[second % 16 * 4]}=`;
			break;
		}
		const third = input.charCodeAt(position);
		position += 1;
		assertLatin1(third);
		output += BASE64_ALPHABET[Math.floor(first / 4)];
		output += BASE64_ALPHABET[first % 4 * 16 + Math.floor(second / 16)];
		output += BASE64_ALPHABET[second % 16 * 4 + Math.floor(third / 64)];
		output += BASE64_ALPHABET[third % 64];
	}
	return output;
};
/**
* Provide given params as default params to given function with optional params.
*
* suitable only for one param functions
* params are shallow merged
*/
const defaultParam = (fn, params) => (...args) => {
	const overrides = args[0];
	const mergedParams = {
		...params,
		...overrides
	};
	if (params.headers || overrides?.headers) mergedParams.headers = mergeHeaders(params.headers, overrides?.headers);
	if (params.fetchOptions || overrides?.fetchOptions) {
		const baseOptions = params.fetchOptions;
		const overrideOptions = overrides?.fetchOptions;
		const mergedFetchOptions = {
			...baseOptions,
			...overrideOptions
		};
		if (baseOptions?.headers || overrideOptions?.headers) mergedFetchOptions.headers = mergeHeaders(baseOptions?.headers, overrideOptions?.headers);
		mergedParams.fetchOptions = mergedFetchOptions;
	}
	return fn(mergedParams);
};
const getBasicAuthHeaders = (credentials) => {
	debug$1(`Basic auth token generated for user "${credentials.username ?? ""}"`);
	return { authorization: `Basic ${encodeBase64(`${credentials.username ?? ""}:${credentials.password ?? ""}`)}` };
};
const getBearerAuthHeaders = (credentials) => {
	if (!credentials.accessToken) return {};
	return { authorization: `Bearer ${credentials.accessToken}` };
};
const fetchOauthTokens = async (credentials, fetchOptions, fetchOverride) => {
	const requireFields = [
		"authorizationCode",
		"redirectUrl",
		"clientId",
		"clientSecret",
		"tokenUrl"
	];
	if (!hasFields(credentials, requireFields)) throw new Error(`Oauth credentials missing: ${findMissingFieldNames(credentials, requireFields)}`);
	const param = new URLSearchParams({
		grant_type: "authorization_code",
		code: credentials.authorizationCode,
		redirect_uri: credentials.redirectUrl,
		client_id: credentials.clientId,
		client_secret: credentials.clientSecret
	});
	debug$1(`Fetching oauth tokens from ${credentials.tokenUrl}`);
	const requestFetch = fetchOverride ?? fetch;
	const { headers: fetchHeaders, ...fetchOptionsWithoutHeaders } = fetchOptions ?? {};
	const response = await requestFetch(credentials.tokenUrl, {
		...fetchOptionsWithoutHeaders,
		method: "POST",
		body: param.toString(),
		headers: mergeHeaders({ "content-type": "application/x-www-form-urlencoded" }, fetchHeaders)
	});
	if (response.ok) return await response.json();
	debug$1(`Fetch Oauth tokens failed with status ${response.status}`);
	return {};
};
const refreshAccessToken = async (credentials, fetchOptions, fetchOverride) => {
	const requireFields = [
		"refreshToken",
		"clientId",
		"clientSecret",
		"tokenUrl"
	];
	if (!hasFields(credentials, requireFields)) throw new Error(`Oauth credentials missing: ${findMissingFieldNames(credentials, requireFields)}`);
	const param = new URLSearchParams({
		client_id: credentials.clientId,
		client_secret: credentials.clientSecret,
		refresh_token: credentials.refreshToken,
		grant_type: "refresh_token"
	});
	const requestFetch = fetchOverride ?? fetch;
	const { headers: fetchHeaders, ...fetchOptionsWithoutHeaders } = fetchOptions ?? {};
	const response = await requestFetch(credentials.tokenUrl, {
		...fetchOptionsWithoutHeaders,
		method: "POST",
		body: param.toString(),
		headers: mergeHeaders({ "Content-Type": "application/x-www-form-urlencoded" }, fetchHeaders)
	});
	if (response.ok) return await response.json();
	debug$1(`Refresh access token failed with status ${response.status}`);
	return {};
};
/**
* Resolve OAuth headers for the given credentials.
*
* This will mutate `credentials` in-place with the freshly issued
* `accessToken`, `refreshToken` (if rotated by the provider), and an
* `expiration` timestamp (ms since epoch). Callers that persist credentials
* across sessions should re-read these fields from the same credentials
* object after this call.
*/
const getOauthHeaders = async (credentials, fetchOptions, fetchOverride) => {
	debug$1("Fetching oauth headers");
	let tokens = {};
	let didRefresh = false;
	if (credentials.accessToken && (credentials.expiration == null && !credentials.refreshToken || credentials.expiration != null && isTokenUnexpired(credentials.expiration))) tokens = {
		access_token: credentials.accessToken,
		refresh_token: credentials.refreshToken
	};
	else {
		tokens = credentials.refreshToken ? await refreshAccessToken(credentials, fetchOptions, fetchOverride) : await fetchOauthTokens(credentials, fetchOptions, fetchOverride);
		didRefresh = true;
	}
	if (didRefresh) {
		if (tokens.access_token) credentials.accessToken = tokens.access_token;
		if (tokens.refresh_token) credentials.refreshToken = tokens.refresh_token;
		if (tokens.access_token) credentials.expiration = getTokenExpiration(tokens.expires_in);
	}
	debug$1("Oauth tokens obtained");
	return {
		tokens,
		headers: tokens.access_token ? { authorization: `Bearer ${tokens.access_token}` } : {}
	};
};
//#endregion
//#region src/client.ts
var client_exports = /* @__PURE__ */ __exportAll({
	DAVClient: () => DAVClient,
	createDAVClient: () => createDAVClient
});
const mergeFetchOptions = (base, override) => {
	if (!override) return base ?? {};
	if (!base) return override;
	const merged = {
		...base,
		...override
	};
	if (base.headers || override.headers) merged.headers = mergeHeaders(base.headers, override.headers);
	return merged;
};
const resolveAuthHeaders = async (client, fetchOptions = client.fetchOptions, fetchOverride = client.fetchOverride) => {
	switch (client.authMethod) {
		case "Basic": return getBasicAuthHeaders(client.credentials);
		case "Bearer": return getBearerAuthHeaders(client.credentials);
		case "Oauth": {
			const { headers } = await getOauthHeaders(client.credentials, fetchOptions, fetchOverride);
			if (!headers.authorization) throw new Error("OAuth authentication failed: token endpoint returned no access token");
			return headers;
		}
		case "Digest": return client.credentials.digestString != null ? { Authorization: `Digest ${client.credentials.digestString}` } : {};
		case "Custom":
			if (!client.authFunction) throw new Error("authMethod 'Custom' requires an authFunction to produce request headers");
			return await client.authFunction(client.credentials) ?? {};
		default: throw new Error("Invalid auth method");
	}
};
const digestStates = /* @__PURE__ */ new WeakMap();
/**
* The `fetch` used for a client's DAV requests. With `authMethod: 'Digest'`
* and a username/password it adds the Digest handshake. Basic clients get it
* too, inactive until a server answers with a Digest-only challenge, so users
* need not know which scheme their server uses. Excluding the `Authorization`
* header via `headersToExclude` opts out of both.
*/
const authFetch = (client, fetchOverride = client.fetchOverride, headersToExclude, requestHeaders = client.fetchOptions?.headers) => {
	const digest = client.authMethod === "Digest" && client.credentials.digestString == null;
	if (!digest && client.authMethod !== "Basic" || new Headers(requestHeaders).has("authorization") || headersToExclude?.some((header) => header.toLowerCase() === "authorization")) return fetchOverride;
	let entry = digestStates.get(client);
	const { username, password } = client.credentials;
	if (!entry || entry.authMethod !== client.authMethod || entry.username !== username || entry.password !== password) {
		entry = {
			state: createDigestAuthState(digest),
			authMethod: client.authMethod,
			username,
			password
		};
		digestStates.set(client, entry);
	}
	return createDigestFetch({
		credentials: client.credentials,
		fetch: fetchOverride,
		state: entry.state
	});
};
const createDAVClient = async (params) => {
	const client = new DAVClient(params);
	client.authHeaders = await resolveAuthHeaders(client);
	client.account = params.defaultAccountType ? await createAccount({
		account: {
			serverUrl: params.serverUrl,
			credentials: params.credentials,
			accountType: params.defaultAccountType
		},
		headers: client.authHeaders,
		fetchOptions: client.fetchOptions,
		fetch: authFetch(client)
	}) : void 0;
	return {
		davRequest: client.davRequest.bind(client),
		propfind: client.propfind.bind(client),
		createAccount: async (...args) => {
			if (!args[0].account.accountType) throw new Error("createAccount requires an accountType; pass one via `account.accountType`.");
			return client.createAccount(...args);
		},
		createObject: client.createObject.bind(client),
		updateObject: client.updateObject.bind(client),
		deleteObject: client.deleteObject.bind(client),
		calendarQuery: client.calendarQuery.bind(client),
		addressBookQuery: client.addressBookQuery.bind(client),
		collectionQuery: client.collectionQuery.bind(client),
		makeCollection: client.makeCollection.bind(client),
		calendarMultiGet: client.calendarMultiGet.bind(client),
		makeCalendar: client.makeCalendar.bind(client),
		freeBusyQuery: client.freeBusyQuery.bind(client),
		syncCollection: client.syncCollection.bind(client),
		supportedReportSet: client.supportedReportSet.bind(client),
		isCollectionDirty: client.isCollectionDirty.bind(client),
		smartCollectionSync: client.smartCollectionSync.bind(client),
		smartCollectionSyncDetailed: client.smartCollectionSyncDetailed.bind(client),
		fetchCalendars: client.fetchCalendars.bind(client),
		fetchCalendarUserAddresses: client.fetchCalendarUserAddresses.bind(client),
		fetchCalendarObjects: client.fetchCalendarObjects.bind(client),
		createCalendarObject: client.createCalendarObject.bind(client),
		updateCalendarObject: client.updateCalendarObject.bind(client),
		deleteCalendarObject: client.deleteCalendarObject.bind(client),
		syncCalendars: client.syncCalendars.bind(client),
		syncCalendarsDetailed: client.syncCalendarsDetailed.bind(client),
		fetchAddressBooks: client.fetchAddressBooks.bind(client),
		addressBookMultiGet: client.addressBookMultiGet.bind(client),
		fetchVCards: client.fetchVCards.bind(client),
		createVCard: client.createVCard.bind(client),
		updateVCard: client.updateVCard.bind(client),
		deleteVCard: client.deleteVCard.bind(client)
	};
};
var DAVClient = class {
	constructor(params) {
		this.serverUrl = params.serverUrl;
		this.credentials = params.credentials;
		this.authMethod = params.authMethod ?? "Basic";
		this.accountType = params.defaultAccountType ?? "caldav";
		this.authFunction = params.authFunction;
		this.fetchOptions = params.fetchOptions ?? {};
		this.fetchOverride = params.fetch;
		this.calendarMultiGet = this.calendarMultiGet.bind(this);
		this.addressBookMultiGet = this.addressBookMultiGet.bind(this);
	}
	async authenticate(force = false, fetchOptions = this.fetchOptions, fetchOverride = this.fetchOverride) {
		if (!force && this.authMethod !== "Oauth") {
			if (this.authHeaders) return;
			if (this.authMethod === "Basic" && this.credentials.username == null && this.credentials.password == null || this.authMethod === "Bearer" && this.credentials.accessToken == null || this.authMethod === "Custom" && !this.authFunction || this.authMethod === "Digest") return;
			if (this.authMethod !== "Basic" && this.authMethod !== "Bearer" && this.authMethod !== "Custom") return;
			this.authHeaders = await resolveAuthHeaders(this, fetchOptions, fetchOverride);
			return;
		}
		if (!force && this.authHeaders && this.credentials.accessToken && (this.credentials.expiration == null || isTokenUnexpired(this.credentials.expiration))) {
			this.authHeaders = { authorization: `Bearer ${this.credentials.accessToken}` };
			return;
		}
		if (this.authentication) return this.authentication;
		const authenticate = async () => {
			this.authHeaders = await resolveAuthHeaders(this, fetchOptions, fetchOverride);
		};
		this.authentication = authenticate();
		try {
			await this.authentication;
		} finally {
			this.authentication = void 0;
		}
	}
	async requestDefaults(params) {
		const mergedFetchOptions = mergeFetchOptions(this.fetchOptions, params?.fetchOptions);
		await this.authenticate(false, mergedFetchOptions, params?.fetch ?? this.fetchOverride);
		const defaultHeaders = mergeHeaders(this.authHeaders, this.fetchOptions?.headers);
		const { headers: _mergedHeaders, ...restMergedFetchOptions } = mergedFetchOptions;
		const effectiveFetchOptions = params?.fetchOptions?.headers != null ? {
			...restMergedFetchOptions,
			headers: params.fetchOptions.headers
		} : restMergedFetchOptions;
		return {
			url: this.serverUrl,
			headers: defaultHeaders,
			account: this.account,
			fetchOptions: effectiveFetchOptions,
			fetch: authFetch(this, params?.fetch, params?.headersToExclude, mergeHeaders(this.fetchOptions?.headers, params?.headers, params?.init?.headers, params?.fetchOptions?.headers))
		};
	}
	async invoke(fn, params) {
		const defaults = await this.requestDefaults(params);
		const callParams = params ? {
			...params,
			fetch: defaults.fetch
		} : params;
		return await defaultParam(fn, defaults)(...[callParams]);
	}
	async login(options) {
		await this.authenticate(true);
		this.account = this.accountType ? await createAccount({
			account: {
				serverUrl: this.serverUrl,
				credentials: this.credentials,
				accountType: this.accountType
			},
			headers: this.authHeaders,
			loadCollections: options?.loadCollections,
			loadObjects: options?.loadObjects,
			fetchOptions: this.fetchOptions,
			fetch: authFetch(this)
		}) : void 0;
	}
	async davRequest(params0) {
		const { init, fetchOptions: _fetchOptions, ...rest } = params0;
		const { headers, ...restInit } = init;
		const defaults = await this.requestDefaults(params0);
		return davRequest({
			...rest,
			init: {
				...restInit,
				headers: mergeHeaders(defaults.headers, headers)
			},
			fetchOptions: defaults.fetchOptions,
			fetch: defaults.fetch
		});
	}
	async createObject(...params) {
		return this.invoke(createObject, params[0]);
	}
	async updateObject(...params) {
		return this.invoke(updateObject, params[0]);
	}
	async deleteObject(...params) {
		return this.invoke(deleteObject, params[0]);
	}
	async propfind(...params) {
		return this.invoke(propfind, params[0]);
	}
	async createAccount(params0) {
		const { account, headers, headersToExclude, loadCollections, loadObjects } = params0;
		const defaults = await this.requestDefaults(params0);
		const accountType = account.accountType ?? this.accountType;
		if (!accountType) throw new Error("createAccount requires an accountType; pass one via `account.accountType` or configure `defaultAccountType` on the DAVClient.");
		return createAccount({
			account: {
				serverUrl: this.serverUrl,
				credentials: this.credentials,
				...account,
				accountType
			},
			headers: mergeHeaders(defaults.headers, headers),
			headersToExclude,
			loadCollections,
			loadObjects,
			fetchOptions: defaults.fetchOptions,
			fetch: defaults.fetch
		});
	}
	async collectionQuery(...params) {
		return this.invoke(collectionQuery, params[0]);
	}
	async makeCollection(...params) {
		return this.invoke(makeCollection, params[0]);
	}
	async syncCollection(...params) {
		return this.invoke(syncCollection, params[0]);
	}
	async supportedReportSet(...params) {
		return this.invoke(supportedReportSet, params[0]);
	}
	async isCollectionDirty(...params) {
		return this.invoke(isCollectionDirty, params[0]);
	}
	async smartCollectionSync(...params) {
		return this.invoke(smartCollectionSync, params[0]);
	}
	async smartCollectionSyncDetailed(param) {
		return this.invoke(smartCollectionSyncDetailed, param);
	}
	async calendarQuery(...params) {
		return this.invoke(calendarQuery, params[0]);
	}
	async makeCalendar(...params) {
		return this.invoke(makeCalendar, params[0]);
	}
	async freeBusyQuery(...params) {
		return this.invoke(freeBusyQuery, params[0]);
	}
	async calendarMultiGet(...params) {
		return this.invoke(calendarMultiGet, params[0]);
	}
	async fetchCalendars(...params) {
		return this.invoke(fetchCalendars, params[0]);
	}
	async fetchCalendarUserAddresses(...params) {
		return this.invoke(fetchCalendarUserAddresses, params[0]);
	}
	async fetchCalendarObjects(...params) {
		return this.invoke(fetchCalendarObjects, params[0]);
	}
	async createCalendarObject(...params) {
		return this.invoke(createCalendarObject, params[0]);
	}
	async updateCalendarObject(...params) {
		return this.invoke(updateCalendarObject, params[0]);
	}
	async deleteCalendarObject(...params) {
		return this.invoke(deleteCalendarObject, params[0]);
	}
	async syncCalendars(...params) {
		return this.invoke(syncCalendars, params[0]);
	}
	async syncCalendarsDetailed(...params) {
		return this.invoke(syncCalendarsDetailed, params[0]);
	}
	async addressBookQuery(...params) {
		return this.invoke(addressBookQuery, params[0]);
	}
	async addressBookMultiGet(...params) {
		return this.invoke(addressBookMultiGet, params[0]);
	}
	async fetchAddressBooks(...params) {
		return this.invoke(fetchAddressBooks, params[0]);
	}
	async fetchVCards(...params) {
		return this.invoke(fetchVCards, params[0]);
	}
	async createVCard(...params) {
		return this.invoke(createVCard, params[0]);
	}
	async updateVCard(...params) {
		return this.invoke(updateVCard, params[0]);
	}
	async deleteVCard(...params) {
		return this.invoke(deleteVCard, params[0]);
	}
};
//#endregion
//#region src/index.ts
var src_default = {
	DAVNamespace,
	DAVNamespaceShort,
	DAVAttributeMap,
	ICALObjects,
	...client_exports,
	...request_exports,
	...collection_exports,
	...account_exports,
	...addressBook_exports,
	...calendar_exports,
	...authHelpers_exports,
	...requestHelpers_exports
};
//#endregion
exports.DAVAttributeMap = DAVAttributeMap;
exports.DAVClient = DAVClient;
exports.DAVNamespace = DAVNamespace;
exports.DAVNamespaceShort = DAVNamespaceShort;
exports.DigestUnsupportedError = DigestUnsupportedError;
exports.ICALObjects = ICALObjects;
exports.addressBookMultiGet = addressBookMultiGet;
exports.addressBookQuery = addressBookQuery;
exports.calendarMultiGet = calendarMultiGet;
exports.calendarQuery = calendarQuery;
exports.cleanupFalsy = cleanupFalsy;
exports.collectionQuery = collectionQuery;
exports.createAccount = createAccount;
exports.createCalendarObject = createCalendarObject;
exports.createDAVClient = createDAVClient;
exports.createObject = createObject;
exports.createVCard = createVCard;
exports.davRequest = davRequest;
exports.default = src_default;
exports.deleteCalendarObject = deleteCalendarObject;
exports.deleteObject = deleteObject;
exports.deleteVCard = deleteVCard;
exports.ensureTrailingSlash = ensureTrailingSlash;
exports.excludeHeaders = excludeHeaders;
exports.fetchAddressBooks = fetchAddressBooks;
exports.fetchCalendarObjects = fetchCalendarObjects;
exports.fetchCalendarUserAddresses = fetchCalendarUserAddresses;
exports.fetchCalendars = fetchCalendars;
exports.fetchHomeUrl = fetchHomeUrl;
exports.fetchOauthTokens = fetchOauthTokens;
exports.fetchPrincipalUrl = fetchPrincipalUrl;
exports.fetchVCards = fetchVCards;
exports.freeBusyQuery = freeBusyQuery;
exports.getBasicAuthHeaders = getBasicAuthHeaders;
exports.getBearerAuthHeaders = getBearerAuthHeaders;
exports.getDAVAttribute = getDAVAttribute;
exports.getOauthHeaders = getOauthHeaders;
exports.isCollectionDirty = isCollectionDirty;
exports.makeCalendar = makeCalendar;
exports.makeCollection = makeCollection;
exports.mergeHeaders = mergeHeaders;
exports.propfind = propfind;
exports.refreshAccessToken = refreshAccessToken;
exports.serviceDiscovery = serviceDiscovery;
exports.smartCollectionSync = smartCollectionSync;
exports.smartCollectionSyncDetailed = smartCollectionSyncDetailed;
exports.supportedReportSet = supportedReportSet;
exports.syncCalendars = syncCalendars;
exports.syncCalendarsDetailed = syncCalendarsDetailed;
exports.syncCollection = syncCollection;
exports.updateCalendarObject = updateCalendarObject;
exports.updateObject = updateObject;
exports.updateVCard = updateVCard;
exports.urlContains = urlContains;
exports.urlEquals = urlEquals;
exports.urlMatches = urlMatches;
