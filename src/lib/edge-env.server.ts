// Cloudflare bindings (such as rate limiters) reach the Worker only through fetch(). server.ts stores
// the env here before each request so server functions can use them. Bindings are the same for every
// request in a deployment, so the latest value is always correct.
type EdgeEnv = Record<string, unknown>;

let edgeEnv: EdgeEnv | undefined;

export function setEdgeEnv(env: unknown): void {
  edgeEnv = env !== null && typeof env === "object" ? (env as EdgeEnv) : undefined;
}

// Undefined outside Cloudflare (local dev and tests).
export function getEdgeEnv(): EdgeEnv | undefined {
  return edgeEnv;
}
