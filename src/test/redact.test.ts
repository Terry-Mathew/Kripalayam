import { describe, expect, it } from "vitest";
import { placeholderIds, protectNeed, restorePlaceholders } from "@/lib/redact";

describe("personal details are removed on the device", () => {
  it("replaces a relative's name and restores it only locally", () => {
    const result = protectNeed("My mother Mary is unwell and Mary is scared.");
    expect(result.text).toBe("My mother [N1] is unwell and [N1] is scared.");
    expect(restorePlaceholders("Lord, hold [N1] close.", result.placeholders)).toBe(
      "Lord, hold Mary close.",
    );
  });
  it("replaces names the person lists, including Malayalam names", () => {
    const result = protectNeed("എന്റെ മകൻ അരുൺ പരീക്ഷയ്ക്ക് തയ്യാറെടുക്കുന്നു", ["അരുൺ"]);
    expect(result.text).not.toContain("അരുൺ");
    expect(placeholderIds(result.text)).toEqual(["N1"]);
  });
  it("drops phone numbers and emails entirely", () => {
    const result = protectNeed("Call 98470 12345 or write to anna.j@example.com");
    expect(result.text).toBe("Call [contact removed] or write to [contact removed]");
    expect(result.contactsRemoved).toBe(2);
  });
  it("replaces hospital names", () => {
    const result = protectNeed("She is at Lakeshore Hospital tonight.");
    expect(result.text).toBe("She is at [P1] tonight.");
    expect(result.placeholders["P1"]).toBe("Lakeshore Hospital");
  });
  it("does not treat God's names as personal names", () => {
    expect(protectNeed("Lord Jesus, please help my family.").text).toBe(
      "Lord Jesus, please help my family.",
    );
  });
});
