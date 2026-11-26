import { describe, expect, it } from "vitest";
import { speechRequest } from "@/lib/speech";

describe("prayer voice", () => {
  it("speaks with the chosen ElevenLabs voice 9vXHtvwThRIkqqC4GqoK on the v3 model", () => {
    const request = speechRequest("[calmly] Loving Father. Amen.", "ml");
    expect(request.url).toBe(
      "https://api.elevenlabs.io/v1/text-to-speech/9vXHtvwThRIkqqC4GqoK?output_format=mp3_44100_128",
    );
    expect(request.body).toMatchObject({
      model_id: "eleven_v3",
      language_code: "ml",
      text: "[calmly] Loving Father. Amen.",
    });
  });
});
