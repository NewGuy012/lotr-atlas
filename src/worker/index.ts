import { applySecurityHeaders } from "../security.ts";

interface WorkerEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

const MAX_REQUEST_URL_LEN = 2048;

function errorResponse(
  status: number,
  message: string,
  isHead: boolean,
  headers?: Record<string, string>,
): Response {
  return applySecurityHeaders(
    new Response(isHead ? null : message, {
      status,
      headers: { "Content-Type": "text/plain; charset=utf-8", ...headers },
    }),
  );
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return errorResponse(405, "Method Not Allowed", false, {
        Allow: "GET, HEAD",
      });
    }
    const isHead = request.method === "HEAD";
    if (request.url.length > MAX_REQUEST_URL_LEN) {
      return errorResponse(414, "URI Too Long", isHead);
    }
    try {
      return applySecurityHeaders(await env.ASSETS.fetch(request), request.url);
    } catch {
      return errorResponse(500, "Internal Server Error", isHead);
    }
  },
};
