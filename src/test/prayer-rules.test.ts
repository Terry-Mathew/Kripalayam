import { describe, expect, it } from "vitest";
import { addVoiceDirection, validatePrayer, validateSpoken } from "@/lib/prayer-rules";
import { samplePrayer } from "@/lib/prayer";

const good = samplePrayer("en", "protestant").join("\n\n");
const options = {
  language: "en" as const,
  tradition: "protestant" as const,
  placeholders: ["N1"],
  passages: ["God is our refuge and strength, a very present help in trouble."],
};

describe("generated prayer checks", () => {
  it("accepts a 120–180 word English prayer that addresses God and ends with Amen", () =>
    expect(validatePrayer(good, options)).toEqual([]));
  it("rejects an English prayer under 120 words", () =>
    expect(validatePrayer("Lord, be near. Amen.", options)).toContain("length"));
  it("rejects an English prayer over 180 words", () =>
    expect(validatePrayer(`${good} ${good}`, options)).toContain("length"));
  it("rejects verse references", () =>
    expect(validatePrayer(good.replace("Amen.", "as Psalm 46:1 says. Amen."), options)).toContain(
      "citation",
    ));
  it("rejects quoting a Scripture passage", () =>
    expect(
      validatePrayer(
        good.replace(
          "Amen.",
          "You are our refuge and strength, a very present help in trouble. Amen.",
        ),
        options,
      ),
    ).toContain("quotation"));
  it("rejects promised cures", () =>
    expect(
      validatePrayer(good.replace("Amen.", "She will surely be healed. Amen."), options),
    ).toContain("promise"));
  it("rejects invented placeholders", () =>
    expect(validatePrayer(good.replace("Amen.", "Bless [N2]. Amen."), options)).toContain(
      "placeholder",
    ));
  it("rejects യേശു in a Catholic Malayalam prayer", () => {
    const ml = samplePrayer("ml", "catholic").join("\n\n").replaceAll("ഈശോ", "യേശു");
    expect(validatePrayer(ml, { ...options, language: "ml", tradition: "catholic" })).toContain(
      "tradition",
    );
  });
  it("never lets a placeholder reach the voice", () =>
    expect(validateSpoken("Lord, bless [N1]. Amen.", "Lord, bless [N1]. Amen.")).toBe(false));
  it("lets the voice carry allowed emotion tags", () =>
    expect(
      validateSpoken(`[calmly] ${good.replace("Holy Spirit", "[short pause] Holy Spirit")}`, good),
    ).toBe(true));
  it("rejects unknown voice tags", () =>
    expect(validateSpoken(`[laughs] ${good}`, good)).toBe(false));
  it("rejects more than 8 voice tags", () =>
    expect(validateSpoken(`${"[softly] ".repeat(9)}${good}`, good)).toBe(false));
  it("never shows a voice tag in the prayer on screen", () =>
    expect(validatePrayer(`[calmly] ${good}`, options)).toContain("placeholder"));
  it("adds calm direction and paragraph pauses when the voice has no tags", () =>
    expect(addVoiceDirection("Lord, be near.\n\nAmen.")).toBe(
      "[calmly] Lord, be near.\n\n[short pause] Amen.",
    ));
  it("keeps the minister's voice in the sample prayers", () => {
    expect(good).toContain("I bring Your child before You");
    expect(good).not.toMatch(/\bwe come\b/i);
    const ml = samplePrayer("ml", "protestant").join("\n\n");
    expect(ml).toContain("യേശുവേ");
    expect(validatePrayer(ml, { ...options, language: "ml" })).toEqual([]);
    expect(
      validatePrayer(samplePrayer("ml", "catholic").join("\n\n"), {
        ...options,
        language: "ml",
        tradition: "catholic",
      }),
    ).toEqual([]);
  });
});
