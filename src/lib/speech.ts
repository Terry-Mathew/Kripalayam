// Browser-safe description of the voice request. The WaveSpeed key is added by
// the server only (src/lib/speech.server.ts).
export const WAVESPEED_API = "https://api.wavespeed.ai/api/v3";
export const SPEECH_MODEL = "elevenlabs/eleven-v4"; // owner choice 2026-12-02
export const VOICE_ID = "9vXHtvwThRIkqqC4GqoK"; // Amal Suresh — calm (owner's chosen ElevenLabs voice)

// Sync mode returns the finished audio in the same response; base64 avoids a
// second download from WaveSpeed's file storage.
export function speechRequest(text: string) {
  return {
    url: `${WAVESPEED_API}/${SPEECH_MODEL}`,
    body: {
      text,
      voice_id: VOICE_ID,
      stability: 0.5,
      enable_sync_mode: true,
      enable_base64_output: true,
    },
  };
}
