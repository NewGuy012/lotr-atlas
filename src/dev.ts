import indexHtml from "./client/index.html";
import { applySecurityHeaders } from "./security.ts";

const rawPort = Number(process.env.PORT);
const port = Number.isInteger(rawPort) && rawPort >= 1 && rawPort <= 65535 ? rawPort : 3000;

const server = Bun.serve({
  port,
  routes: {
    "/*": indexHtml,
  },
  development: {
    hmr: true,
    console: true,
  },
  fetch() {
    return applySecurityHeaders(new Response("Not Found", { status: 404 }), true);
  },
});

console.log(`Middle-earth Atlas dev server listening at ${server.url}`);
