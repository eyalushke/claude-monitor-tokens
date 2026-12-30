const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

/**
 * True only for requests made by the dashboard itself, on this computer.
 *
 * - Host must be a local name. Another website cannot fake this, even by
 *   pointing its own domain at 127.0.0.1 (DNS rebinding). It is also never true
 *   on a hosting provider.
 * - Sec-Fetch-Site is set by the browser, and is something else when another
 *   website sends the request.
 */
export function isLocalRequest(headers: Headers): boolean {
  if (!LOCAL_HOST.test(headers.get("host") ?? "")) return false;
  const site = headers.get("sec-fetch-site");
  return site === null || site === "same-origin" || site === "none";
}
