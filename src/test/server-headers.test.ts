// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { getEdgeEnv, getWaitUntil, setEdgeEnv } from "@/lib/edge-env.server";

const app = vi.fn<(request: Request, env?: unknown, ctx?: unknown) => Promise<Response>>();
vi.mock("@tanstack/react-start/server-entry", () => ({ default: { fetch: app } }));

const { default: server } = await import("@/server");

const CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; frame-src https://challenges.cloudflare.com; connect-src 'self'; media-src 'self' blob:; frame-ancestors 'none'; object-src 'none'; base-uri 'self'";

function expectSecurityHeaders(response: Response) {
  expect(response.headers.get("content-security-policy-report-only")).toBe(CSP);
  expect(response.headers.get("content-security-policy")).toBeNull();
  expect(response.headers.get("strict-transport-security")).toBe(
    "max-age=63072000; includeSubDomains",
  );
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expect(response.headers.get("referrer-policy")).toBe("no-referrer");
  expect(response.headers.get("permissions-policy")).toBe(
    "camera=(), microphone=(), geolocation=()",
  );
}

const visit = (request = new Request("https://example.test/"), env?: unknown, ctx?: unknown) =>
  server.fetch(request, env, ctx);

afterEach(() => {
  app.mockReset();
  vi.restoreAllMocks();
  setEdgeEnv(undefined);
});

describe("security headers", () => {
  it("are set on a normal page, keeping its own status and headers", async () => {
    app.mockResolvedValue(
      new Response("<p>ok</p>", {
        status: 201,
        headers: { "content-type": "text/html", "cache-control": "max-age=60" },
      }),
    );
    const response = await visit();
    expectSecurityHeaders(response);
    expect(response.status).toBe(201);
    expect(response.headers.get("content-type")).toBe("text/html");
    expect(response.headers.get("cache-control")).toBe("max-age=60");
    expect(await response.text()).toBe("<p>ok</p>");
  });

  it("are set even when the original headers cannot be changed", async () => {
    app.mockResolvedValue(Response.redirect("https://example.test/next", 302));
    const response = await visit();
    expectSecurityHeaders(response);
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("https://example.test/next");
  });

  it("are set on the replacement for a swallowed rendering error, which is never cached", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    app.mockResolvedValue(
      Response.json({ unhandled: true, message: "HTTPError" }, { status: 500 }),
    );
    const response = await visit();
    expectSecurityHeaders(response);
    expect(response.status).toBe(500);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("are set on the error page after a thrown error, which is never cached", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    app.mockRejectedValue(new Error("boom"));
    const response = await visit();
    expectSecurityHeaders(response);
    expect(response.status).toBe(500);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("stops any other server error from being cached", async () => {
    app.mockResolvedValue(new Response("<p>error</p>", { status: 500 }));
    expect((await visit()).headers.get("cache-control")).toBe("no-store");
  });
});

describe("Cloudflare bindings and waitUntil", () => {
  function context() {
    return {
      tasks: [] as Promise<unknown>[],
      waitUntil(task: Promise<unknown>) {
        this.tasks.push(task);
      },
    };
  }

  // Records what server code can see while a request is being handled.
  function observe() {
    const seen: { env?: unknown; waits?: boolean } = {};
    app.mockImplementation(async () => {
      seen.env = getEdgeEnv();
      const waitUntil = getWaitUntil();
      seen.waits = !!waitUntil;
      waitUntil?.(Promise.resolve());
      return new Response("ok");
    });
    return seen;
  }

  it("come from the arguments when Cloudflare calls the entry directly", async () => {
    const seen = observe();
    const env = { name: "direct" };
    const ctx = context();
    await visit(undefined, env, ctx);
    expect(seen.env).toBe(env);
    expect(ctx.tasks).toHaveLength(1);
  });

  // The built Worker calls this entry as fetch(request) only; Nitro attaches env and context to
  // the request. Missing them would silently switch off the rate limits.
  it("come from the request in the built Worker", async () => {
    const seen = observe();
    const env = { name: "nitro" };
    const ctx = context();
    const request = Object.assign(new Request("https://example.test/"), {
      runtime: { name: "cloudflare", cloudflare: { env, context: ctx } },
    });
    await visit(request);
    expect(seen.env).toBe(env);
    expect(ctx.tasks).toHaveLength(1);
  });

  it("are absent outside Cloudflare", async () => {
    const seen = observe();
    await visit();
    expect(seen).toEqual({ env: undefined, waits: false });
    expect(getWaitUntil()).toBeUndefined();
  });
});
