import { applySecurityHeaders } from "../security.ts";

interface WorkerEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return applySecurityHeaders(
        new Response("Method Not Allowed", {
          status: 405,
          headers: { Allow: "GET, HEAD", "Cache-Control": "no-store" },
        }),
      );
    }
    try {
      return applySecurityHeaders(await env.ASSETS.fetch(request));
    } catch {
      return applySecurityHeaders(
        new Response("Internal Server Error", {
          status: 500,
          headers: { "Cache-Control": "no-store" },
        }),
      );
    }
  },
};
