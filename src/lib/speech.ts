// Browser-safe description of the ElevenLabs request; the key is added by the
// server route only.
export const SPEECH_MODEL = "eleven_v3";
export const VOICE_ID = "9vXHtvwThRIkqqC4GqoK"; // Amal Suresh — calm (owner's ElevenLabs account)

export function speechRequest(text: string, language: "en" | "ml") {
  return {
    url: `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`,
    body: {
      text,
      model_id: SPEECH_MODEL,
      language_code: language,
      voice_settings: { stability: 0.5 },
    },
  };
}
