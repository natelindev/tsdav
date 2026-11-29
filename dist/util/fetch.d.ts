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
export declare const fetch: typeof globalThis.fetch;
