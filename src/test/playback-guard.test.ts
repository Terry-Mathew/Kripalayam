// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { setEdgeEnv } from "@/lib/edge-env.server";
import { claimPlaybackUse, MAX_USES_PER_PART } from "@/lib/playback-guard.server";
import { sha256Hex } from "@/lib/signing";

// Each test uses its own signature because counts live for the life of the module.
let counter = 0;
const freshSignature = () => (counter += 1).toString(16).padStart(64, "0");

afterEach(() => setEdgeEnv(undefined));

describe("playback replay guard", () => {
  it("allows each part twice, then reports the grant as used up", async () => {
    const signature = freshSignature();
    const use = () => claimPlaybackUse(signature, "prayer", 10_000, 0);
    expect(MAX_USES_PER_PART).toBe(2);
    expect(await use()).toBe("allowed");
    expect(await use()).toBe("allowed");
    expect(await use()).toBe("exhausted");
    expect(await use()).toBe("exhausted");
  });

  it("counts the prayer and the Scripture reading separately", async () => {
    const signature = freshSignature();
    await claimPlaybackUse(signature, "prayer", 10_000, 0);
    await claimPlaybackUse(signature, "prayer", 10_000, 0);
    expect(await claimPlaybackUse(signature, "scripture", 10_000, 0)).toBe("allowed");
  });

  it("cannot be beaten by sending the requests at the same moment", async () => {
    const signature = freshSignature();
    const results = await Promise.all(
      Array.from({ length: 6 }, () => claimPlaybackUse(signature, "prayer", 10_000, 0)),
    );
    expect(results.filter((result) => result === "allowed")).toHaveLength(2);
  });

  it("forgets a grant once it has expired", async () => {
    const signature = freshSignature();
    await claimPlaybackUse(signature, "prayer", 1_000, 0);
    await claimPlaybackUse(signature, "prayer", 1_000, 0);
    expect(await claimPlaybackUse(signature, "prayer", 1_000, 1_000)).toBe("exhausted");
    // Past the expiry the old count is pruned (verifyPlayback refuses such a grant anyway).
    expect(await claimPlaybackUse(signature, "prayer", 9_000, 2_000)).toBe("allowed");
  });

  it("uses a Cloudflare binding when one exists, keyed only by a hash", async () => {
    const consume = vi.fn(async () => ({ success: false }));
    setEdgeEnv({ PLAYBACK_GUARD: { consume } });
    const signature = freshSignature();
    expect(await claimPlaybackUse(signature, "prayer", 10_000, 0)).toBe("exhausted");
    expect(consume).toHaveBeenCalledWith({
      key: await sha256Hex(`${signature}:prayer`),
      limit: 2,
      expires: 10_000,
    });
  });

  it("fails closed when that binding breaks", async () => {
    setEdgeEnv({
      PLAYBACK_GUARD: {
        consume: async () => {
          throw new Error("guard down");
        },
      },
    });
    expect(await claimPlaybackUse(freshSignature(), "prayer", 10_000, 0)).toBe("unconfigured");
  });

  it("counts in memory when a deployed Worker has no guard binding", async () => {
    setEdgeEnv({});
    expect(await claimPlaybackUse(freshSignature(), "prayer", 10_000, 0)).toBe("allowed");
  });
});
