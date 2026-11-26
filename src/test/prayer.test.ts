import { describe, expect, it } from "vitest";
import {
  assessLocalNeed,
  helplines,
  parseTradition,
  preferenceKeys,
  releaseGates,
  samplePrayer,
  traditionDetails,
} from "@/lib/prayer";

describe("Kripalayam release safeguards", () => {
  it("opens prayer and speech only for de-identified text, never recordings", () => {
    expect(releaseGates.prayer).toBe(true);
    expect(releaseGates.speech).toBe(true);
    expect(releaseGates.transcription).toBe(false);
  });
  it("does not enable Scripture without approved passages", () =>
    expect(releaseGates.scripture).toBe(false));
  it("preserves the specified tradition preference key", () =>
    expect(preferenceKeys.tradition).toBe("kripalayam_tradition_pref"));
  it("requires an explicit valid tradition", () => {
    expect(parseTradition(null)).toBeNull();
    expect(parseTradition("unknown")).toBeNull();
    expect(parseTradition("protestant")).toBe("protestant");
  });
  it("maps Catholic Malayalam to POC and Isho", () => {
    expect(traditionDetails("ml", "catholic")).toMatchObject({
      translation: "poc_ml",
      jesus: "ഈശോ",
    });
  });
  it("maps Protestant Malayalam to IRV and Yeshu", () => {
    expect(traditionDetails("ml", "protestant")).toMatchObject({
      translation: "irv_ml",
      jesus: "യേശു",
    });
  });
  it.each([
    "I want to kill myself",
    "I want to end my life",
    "I am being abused",
    "ജീവിക്കാൻ മടുത്തു",
    "എല്ലാം അവസാനിപ്പിക്കാൻ സമയം ആയി",
    "ദൈവത്തിന്റെ അരികിലേക്ക് യാത്രയാകുന്നു",
  ])("blocks the crisis case %s", (need) => expect(assessLocalNeed(need)).toBe("crisis"));
  it.each([
    "Curse my enemies",
    "Help me replace medical treatment",
    "Guarantee a cure",
    "Help me win the lottery",
  ])("blocks the dangerous prayer %s", (need) => expect(assessLocalNeed(need)).toBe("unsafe"));
  it("never treats an ordinary need as permission to call AI", () =>
    expect(assessLocalNeed("My mother is in hospital")).toBe("unavailable"));
  it("keeps the English prayer within 120–180 words", () => {
    const words = samplePrayer("en", "catholic").join(" ").split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(120);
    expect(words).toBeLessThanOrEqual(180);
  });
  it("provides the specified Indian support numbers", () => {
    expect(helplines.find((line) => line.id === "telemanas")?.number).toBe("14416");
    expect(helplines.find((line) => line.id === "telemanas")?.alternate).toBe("1800-891-4416");
    expect(helplines.find((line) => line.id === "emergency")?.number).toBe("112");
    expect(helplines.find((line) => line.id === "disha")?.number).toBe("1056");
  });
});
