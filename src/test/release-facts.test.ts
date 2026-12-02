import { describe, expect, it } from "vitest";
import {
  hasPendingOwnerFacts,
  isFilledFact,
  ownerFacts,
  type OwnerFacts,
} from "@/content/legal/owner-facts";

const factKeys = Object.keys(ownerFacts) as (keyof OwnerFacts)[];

describe("Owner facts before launch", () => {
  it("reports pending facts while the owner has not filled them in", () => {
    expect(hasPendingOwnerFacts()).toBe(true);
  });

  it("reports pending as soon as any one fact is still empty", () => {
    const filled = Object.fromEntries(factKeys.map((key) => [key, "confirmed"])) as OwnerFacts;
    expect(hasPendingOwnerFacts(filled)).toBe(false);

    for (const key of factKeys) {
      expect(hasPendingOwnerFacts({ ...filled, [key]: null })).toBe(true);
      expect(hasPendingOwnerFacts({ ...filled, [key]: "   " })).toBe(true);
    }
  });

  it("treats blank text as not filled", () => {
    expect(isFilledFact(null)).toBe(false);
    expect(isFilledFact("")).toBe(false);
    expect(isFilledFact("  ")).toBe(false);
    expect(isFilledFact("Confirmed text")).toBe(true);
  });

  it("tracks the thirteen facts the owner must confirm", () => {
    expect(factKeys).toHaveLength(13);
  });

  // Run with RELEASE_CHECK=1 before launch. Normal CI skips this until the owner fills every fact.
  it.runIf(process.env["RELEASE_CHECK"] === "1")("leaves no owner fact unfilled", () => {
    const unfilled = factKeys.filter((key) => !isFilledFact(ownerFacts[key]));
    expect(unfilled).toEqual([]);
  });
});
