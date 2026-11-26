import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  getApprovedPassages,
  getSourcedPassages,
  scriptureCategories,
  sourcedPassages,
} from "@/lib/scripture";

describe("Sourced Scripture, not model memory", () => {
  it("contains 35 anchor passages in each licensed edition", () => {
    expect(sourcedPassages.filter((p) => p.translation === "web_en")).toHaveLength(35);
    expect(sourcedPassages.filter((p) => p.translation === "irv_ml")).toHaveLength(35);
  });
  it.each(scriptureCategories)("has five exact excerpts per language for %s", (category) => {
    expect(getSourcedPassages("en", "protestant", category)).toHaveLength(5);
    expect(getSourcedPassages("ml", "protestant", category)).toHaveLength(5);
  });
  it("does not replace POC or RSV-CE with Protestant Scripture", () => {
    expect(getSourcedPassages("en", "catholic", "peace")).toEqual([]);
    expect(getSourcedPassages("ml", "catholic", "peace")).toEqual([]);
  });
  it("requires an explicit tradition", () =>
    expect(getSourcedPassages("en", null, "peace")).toEqual([]));
  it("does not invent pastoral approval", () => {
    expect(getApprovedPassages("en", "protestant", "peace")).toEqual([]);
    expect(getApprovedPassages("ml", "protestant", "peace")).toEqual([]);
  });
  it("preserves the exact extracted wording against recorded source hashes", () => {
    for (const passage of sourcedPassages) {
      expect(createHash("sha256").update(passage.text).digest("hex")).toBe(passage.sha256);
      expect(passage.text).toBe(passage.verses.map((v) => v.text).join(" "));
      expect(passage.verses.map((v) => v.number)).toEqual(
        Array.from(
          { length: passage.verseEnd - passage.verseStart + 1 },
          (_, i) => passage.verseStart + i,
        ),
      );
    }
  });
  it("retrieves the publisher wording of John 14:27 rather than an AI approximation", () => {
    const passage = sourcedPassages.find((p) => p.id === "web_en_JHN_14_27_27");
    expect(passage?.text).toBe(
      "Peace I leave with you. My peace I give to you; not as the world gives, I give to you. Don’t let your heart be troubled, neither let it be fearful.",
    );
    expect(passage?.sourceUrl).toBe("https://ebible.org/eng-web/JHN14.htm");
  });
});
