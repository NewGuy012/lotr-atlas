import indexHtml from "./client/index.html";
import { CSP_HEADER, SECURITY_HEADERS } from "./security.ts";

const rawPort = Number(process.env.PORT);
const port =
  Number.isInteger(rawPort) && rawPort >= 1 && rawPort <= 65535
    ? rawPort
    : 3000;

const DEV_HEADERS = new Headers(
  Object.entries(SECURITY_HEADERS).filter(
    ([key]) => key !== "Content-Security-Policy",
  ),
);
DEV_HEADERS.set("Content-Security-Policy-Report-Only", CSP_HEADER);

function withDevHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of DEV_HEADERS.entries()) {
    if (!headers.has(key)) headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

const server = Bun.serve({
  hostname: "127.0.0.1",
  port,
  routes: {
    "/*": indexHtml,
  },
  fetch() {
    return withDevHeaders(new Response("Not Found", { status: 404 }));
  },
  development: {
    hmr: true,
    console: true,
  },
});

console.log(`Middle-earth Atlas dev server listening at ${server.url}`);
