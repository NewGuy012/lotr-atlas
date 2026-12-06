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
          headers: { Allow: "GET, HEAD" },
        }),
        false,
      );
    }
    try {
      const response = await env.ASSETS.fetch(request);
      return applySecurityHeaders(response, false);
    } catch {
      return applySecurityHeaders(new Response("Internal Server Error", { status: 500 }), false);
    }
  },
};
