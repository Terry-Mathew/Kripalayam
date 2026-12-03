import "./lib/error-capture";

import { PRIVATE_ERROR_MESSAGE } from "./lib/privacy";
import { renderErrorPage } from "./lib/error-page";
import { cloudflareRuntime, runWithWaitUntil, setEdgeEnv } from "./lib/edge-env.server";
import { withSecurityHeaders } from "./lib/security-headers";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

const NO_STORE_HTML_HEADERS = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
};

const NO_STORE_JSON_HEADERS = { "cache-control": "no-store" };

function isApiPath(request: Request): boolean {
  try {
    return new URL(request.url).pathname.startsWith("/api/");
  } catch {
    return false;
  }
}

function catastrophicErrorResponse(api: boolean): Response {
  if (api)
    return Response.json({ error: "unavailable" }, { status: 500, headers: NO_STORE_JSON_HEADERS });
  return new Response(renderErrorPage(), { status: 500, headers: NO_STORE_HTML_HEADERS });
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(
  response: Response,
  api: boolean,
): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(PRIVATE_ERROR_MESSAGE);
  return catastrophicErrorResponse(api);
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

function normalizeApiHtmlFallback(response: Response): Response {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) return response;
  if (response.status === 404) {
    return Response.json({ error: "not_found" }, { status: 404, headers: NO_STORE_JSON_HEADERS });
  }
  return Response.json(
    { error: "method_not_allowed" },
    { status: 405, headers: { allow: "POST", ...NO_STORE_JSON_HEADERS } },
  );
}

async function respond(request: Request, env: unknown, ctx: unknown): Promise<Response> {
  const api = isApiPath(request);
  try {
    const handler = await getServerEntry();
    const response = await handler.fetch(request, env, ctx);
    const normalized = await normalizeCatastrophicSsrResponse(response, api);
    return api ? normalizeApiHtmlFallback(normalized) : normalized;
  } catch {
    console.error(PRIVATE_ERROR_MESSAGE);
    return catastrophicErrorResponse(api);
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const cloudflare = cloudflareRuntime(request, env, ctx);
    setEdgeEnv(cloudflare.env);
    const response = await runWithWaitUntil(cloudflare.context, () => respond(request, env, ctx));
    return withSecurityHeaders(response);
  },
};
