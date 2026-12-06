/** Shared CSP and security headers for Bun dev server and Cloudflare Worker. */

export function buildCsp(isDev: boolean): string {
  const connectSrc = isDev ? "'self' ws: wss:" : "'self'";
  const scriptSrc = isDev ? "'self' 'unsafe-inline'" : "'self'";
  const styleSrc = isDev
    ? "'self' 'unsafe-inline' https://fonts.googleapis.com"
    : "'self' https://fonts.googleapis.com";

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    `style-src ${styleSrc}`,
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    `connect-src ${connectSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'none'",
  ].join("; ");
}

export function getSecurityHeaders(isDev: boolean): Record<string, string> {
  return {
    "Content-Security-Policy": buildCsp(isDev),
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  };
}

export function applySecurityHeaders(response: Response, isDev: boolean): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(getSecurityHeaders(isDev))) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
