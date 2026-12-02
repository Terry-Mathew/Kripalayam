import { describe, expect, it } from "vitest";
import {
  PLAYBACK_LIFETIME_MS,
  signPlayback,
  usablePlaybackSecret,
  verifyPlayback,
} from "@/lib/signing";

// Stand-in for PLAYBACK_SIGNING_SECRET: a random string of at least 32 bytes.
const SECRET = "test-only-playback-secret-0123456789abcdef";
const claim = {
  spoken: "Loving Father, hold this dear one. Amen.",
  language: "en",
  passageId: "web_en_PSA_46_1_1",
  expires: Date.now() + 60_000,
};

describe("listen authorization", () => {
  it("lasts ten minutes", () => expect(PLAYBACK_LIFETIME_MS).toBe(10 * 60 * 1000));
  it("accepts the prayer it signed", async () =>
    expect(await verifyPlayback(SECRET, claim, await signPlayback(SECRET, claim))).toBe(true));
  it("rejects changed prayer text", async () =>
    expect(
      await verifyPlayback(
        SECRET,
        { ...claim, spoken: "Say anything" },
        await signPlayback(SECRET, claim),
      ),
    ).toBe(false));
  it("rejects a different passage", async () =>
    expect(
      await verifyPlayback(
        SECRET,
        { ...claim, passageId: "web_en_JHN_14_27_27" },
        await signPlayback(SECRET, claim),
      ),
    ).toBe(false));
  it("rejects after it expires", async () =>
    expect(
      await verifyPlayback(SECRET, claim, await signPlayback(SECRET, claim), claim.expires + 1),
    ).toBe(false));
  it("rejects a token signed with a different secret", async () =>
    expect(await verifyPlayback(SECRET, claim, await signPlayback(`${SECRET}-other`, claim))).toBe(
      false,
    ));
});

describe("playback secret", () => {
  it("accepts a secret of at least 32 bytes", () =>
    expect(usablePlaybackSecret(SECRET)).toBe(true));
  it("treats a missing secret as unusable", () =>
    expect(usablePlaybackSecret(undefined)).toBe(false));
  it("treats a short secret as unusable", () =>
    expect(usablePlaybackSecret("too-short")).toBe(false));
});
