import { DAVResponse } from '../types/DAVTypes';
export declare const assertDAVResponses: (responses: DAVResponse[], context: string) => void;
export declare const assertDAVMultistatus: (responses: DAVResponse[], context: string) => void;
/**
 * Select the target response from a Depth: 0 PROPFIND.
 *
 * Per RFC 4918 §9.1 and §10.2, a Depth: 0 PROPFIND applies only to the
 * Request-URI. Some servers (e.g. cPanel CalDAV on principal URLs) return a
 * single 207 response whose `<D:href>` does not match the Request-URI.
 * Prefer an href match, and fall back to the lone response when only one was
 * returned (ignoring empty `<D:multistatus/>` wrappers).
 */
export declare const findDepthZeroResponse: (responses: DAVResponse[], targetUrl: string) => DAVResponse | undefined;
export declare const assertDAVDiscovery: (responses: DAVResponse[], context: string) => void;
export declare const assertDAVProperty: (response: DAVResponse, name: string, context: string) => void;
export declare const assertDAVObjectResponses: (responses: DAVResponse[], property: string, objectUrls: string[], baseUrl: string, context: string) => void;
export declare const getDAVText: (value: any) => string | undefined;
