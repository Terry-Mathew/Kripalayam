// Cloudflare bindings (such as rate limiters) reach the Worker only through fetch(). server.ts stores
// the env here before each request so server functions can use them. Bindings are the same for every
// request in a deployment, so the latest value is always correct.
import { AsyncLocalStorage } from "node:async_hooks";

type EdgeEnv = Record<string, unknown>;

let edgeEnv: EdgeEnv | undefined;

export function setEdgeEnv(env: unknown): void {
  edgeEnv = env !== null && typeof env === "object" ? (env as EdgeEnv) : undefined;
}

// Undefined outside Cloudflare (local dev and tests).
export function getEdgeEnv(): EdgeEnv | undefined {
  return edgeEnv;
}

// The execution context is different: it belongs to one request, so it is never kept in a module
// variable. AsyncLocalStorage gives each request, and everything it awaits, its own value.
type WaitUntil = (task: Promise<unknown>) => void;

const requestScope = new AsyncLocalStorage<WaitUntil | undefined>();

export function runWithWaitUntil<T>(context: unknown, run: () => T): T {
  const candidate = context as { waitUntil?: unknown } | null | undefined;
  const waitUntil =
    typeof candidate?.waitUntil === "function"
      ? // Called on the context itself: Workers reject a detached waitUntil.
        (candidate.waitUntil as WaitUntil).bind(candidate)
      : undefined;
  return requestScope.run(waitUntil, run);
}

// Keeps the Worker alive for work that finishes after the response. Undefined outside a request on
// Cloudflare; callers then await the work themselves.
export function getWaitUntil(): WaitUntil | undefined {
  return requestScope.getStore();
}

// Where Cloudflare's env and context arrive. A plain Worker passes them to fetch(). The Nitro build
// calls the app entry with the request only and attaches both to `request.runtime.cloudflare`.
export function cloudflareRuntime(request: Request, env: unknown, context: unknown) {
  const attached = (request as { runtime?: { cloudflare?: { env?: unknown; context?: unknown } } })
    .runtime?.cloudflare;
  return { env: env ?? attached?.env, context: context ?? attached?.context };
}
