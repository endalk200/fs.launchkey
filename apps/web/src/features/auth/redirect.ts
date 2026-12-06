/** Where users land after signing in or up when no `redirect` was requested. */
export const DEFAULT_AUTHENTICATED_PATH = "/home";

const PLACEHOLDER_ORIGIN = "http://launchkey.invalid";

/**
 * Accepts only same-origin paths, so `?redirect=` can't send users to another
 * site after they sign in. Returns the normalized path, or `undefined`.
 */
export const sanitizeRedirect = (value: unknown): string | undefined => {
  if (typeof value !== "string" || !value.startsWith("/")) return undefined;
  // `URL` applies the browser's own parsing rules, which catches tricks such as
  // `//evil.com`, `/\evil.com`, and embedded tabs or newlines.
  const url = URL.parse(value, PLACEHOLDER_ORIGIN);
  if (url === null || url.origin !== PLACEHOLDER_ORIGIN) return undefined;
  // Dot segments can collapse into `//host` (`/a/..//evil.com`), which a
  // browser reads as another origin.
  if (url.pathname.startsWith("//")) return undefined;
  return `${url.pathname}${url.search}${url.hash}`;
};

export interface AuthSearch {
  readonly redirect?: string | undefined;
}

// Always return the key: TanStack Router merges this result over the raw
// search params, so omitting it would let an unsafe value through.
export const validateAuthSearch = (search: Record<string, unknown>): AuthSearch => ({
  redirect: sanitizeRedirect(search["redirect"]),
});
