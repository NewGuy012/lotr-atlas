import indexHtml from "./client/index.html";
import { applySecurityHeaders } from "./security.ts";

const port = Number(process.env.PORT ?? 3000);

const server = Bun.serve({
  port,
  routes: {
    "/*": indexHtml,
  },
  development: {
    hmr: true,
    console: true,
  },
  fetch(req) {
    return applySecurityHeaders(
      new Response(`Not Found: ${new URL(req.url).pathname}`, { status: 404 }),
      true,
    );
  },
});

console.log(`Middle-earth Atlas dev server listening at ${server.url}`);
