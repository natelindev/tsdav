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
export const fetch: typeof globalThis.fetch = (...args) => {
  if (typeof globalThis !== 'undefined' && typeof globalThis.fetch === 'function') {
    return globalThis.fetch(...args);
  }
  throw new Error(
    'tsdav: global fetch is not available in this runtime. ' +
      'Upgrade to Node.js >= 18, run under a browser/Bun/Deno, or install a fetch polyfill ' +
      'on globalThis before making a request. You can also pass a custom `fetch` implementation ' +
      'to `createDAVClient`, `DAVClient`, or individual request helpers.',
  );
};
