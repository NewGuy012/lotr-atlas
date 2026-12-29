/** Precomputed production CSP and security headers for the Cloudflare Worker. */

export const CSP_HEADER = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self'",
  "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
  "form-action 'none'",
  "upgrade-insecure-requests",
].join("; ");

export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  "Content-Security-Policy": CSP_HEADER,
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "X-Permitted-Cross-Domain-Policies": "none",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy":
    "accelerometer=(), autoplay=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};

export const IMMUTABLE_CACHE_CONTROL = "public, max-age=31536000, immutable";
export const REVALIDATE_CACHE_CONTROL = "public, max-age=0, must-revalidate";

const HASHED_ASSET_PATTERN =
  /^\/(?:assets\/[^/?#]+|[^/?#]+-[a-z0-9]{8}\.(?:js|css|jpg|jpeg|png|webp|svg|woff2?))$/i;

export function isImmutableAssetPath(requestUrl?: string): boolean {
  if (!requestUrl) return false;
  try {
    return HASHED_ASSET_PATTERN.test(new URL(requestUrl).pathname);
  } catch {
    return false;
  }
}

export function renderCloudflareHeadersFile(): string {
  const globalLines = [
    "/*",
    ...Object.entries(SECURITY_HEADERS).map(([k, v]) => `  ${k}: ${v}`),
    `  Cache-Control: ${REVALIDATE_CACHE_CONTROL}`,
  ];
  const assetLines = [
    "/assets/*",
    "  ! Cache-Control",
    `  Cache-Control: ${IMMUTABLE_CACHE_CONTROL}`,
  ];
  return `${globalLines.join("\n")}\n\n${assetLines.join("\n")}\n`;
}

export function applySecurityHeaders(
  response: Response,
  requestUrl?: string,
): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  if (response.status >= 400) {
    headers.set("Cache-Control", "no-store");
  } else if (response.status >= 200 && response.status < 400) {
    if (isImmutableAssetPath(requestUrl)) {
      headers.set("Cache-Control", IMMUTABLE_CACHE_CONTROL);
    } else if (!headers.has("Cache-Control")) {
      headers.set("Cache-Control", REVALIDATE_CACHE_CONTROL);
    }
  }
  const body =
    response.status === 204 ||
    response.status === 205 ||
    response.status === 304
      ? null
      : response.body;
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
