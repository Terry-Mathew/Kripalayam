import { render, screen, cleanup } from "@testing-library/react";
import { describe, expect, it, vi, afterEach, beforeEach } from "vitest";
import type { ErrorRouteComponent } from "@tanstack/react-router";
import { PRIVATE_ERROR_MESSAGE, privateErrorSummary } from "@/lib/privacy";
import { Route } from "@/routes/__root";

const PRIVATE_TEXT = "My mother Anitha has cancer";

vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  useRouter: () => ({ invalidate: vi.fn() }),
}));

describe("Personal needs are not diagnostic content", () => {
  it.each([
    "My mother Anitha has cancer",
    new Error("എന്റെ അമ്മ ആശുപത്രിയിലാണ്", { cause: new Error("private recording") }),
    { message: "private transcript", need: "personal prayer" },
    new Response(null, { status: 500 }),
  ])("discards messages, causes, objects and responses", (error) => {
    expect(privateErrorSummary(error)).toBe(PRIVATE_ERROR_MESSAGE);
  });
});

describe("Root error page never shows or logs prayer text", () => {
  // The option type also allows `false`; the root route always sets a component.
  const ErrorPage = Route.options.errorComponent as ErrorRouteComponent;
  let logs: unknown[][];

  beforeEach(() => {
    logs = [];
    for (const method of ["log", "info", "warn", "error", "debug"] as const) {
      vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
        logs.push(args);
      });
    }
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders fixed copy for an error that carries personal text", () => {
    const error = new Error(PRIVATE_TEXT, { cause: new Error("private recording") });
    render(<ErrorPage error={error} reset={() => {}} />);

    expect(screen.getByText("This page didn't load")).toBeTruthy();
    expect(document.body.textContent).not.toContain("Anitha");
    expect(document.body.textContent).not.toContain("private");
  });

  it("writes nothing personal to the console", () => {
    const error = new Error(PRIVATE_TEXT, { cause: new Error("private recording") });
    render(<ErrorPage error={error} reset={() => {}} />);

    expect(JSON.stringify(logs)).not.toContain("Anitha");
    expect(JSON.stringify(logs)).not.toContain("private");
  });
});
