// Playback authorization: the signature covers a hash of validated prayer text,
// so the voice route speaks only what Kripalayam itself produced. No personal
// text is placed inside the token.
const encoder = new TextEncoder();

function toHex(buffer: ArrayBuffer) {
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
export async function sha256Hex(text: string) {
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(text)));
}

async function hmacKey(secret: string) {
  const material = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`kripalayam-playback-v1:${secret}`),
  );
  return crypto.subtle.importKey("raw", material, { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}
export type PlaybackClaim = {
  spoken: string;
  language: string;
  passageId: string | null;
  expires: number;
};
async function payload(claim: PlaybackClaim) {
  return `v1|${claim.language}|${claim.passageId ?? "none"}|${claim.expires}|${await sha256Hex(claim.spoken)}`;
}

export async function signPlayback(secret: string, claim: PlaybackClaim) {
  return toHex(
    await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode(await payload(claim))),
  );
}
export async function verifyPlayback(
  secret: string,
  claim: PlaybackClaim,
  signature: string,
  now = Date.now(),
) {
  if (!/^[a-f0-9]{64}$/.test(signature) || !Number.isFinite(claim.expires) || claim.expires < now)
    return false;
  const bytes = new Uint8Array(signature.match(/../g)!.map((pair) => parseInt(pair, 16)));
  return crypto.subtle.verify(
    "HMAC",
    await hmacKey(secret),
    bytes,
    encoder.encode(await payload(claim)),
  );
}
export const PLAYBACK_LIFETIME_MS = 30 * 60 * 1000;

// PLAYBACK_SIGNING_SECRET must be a random string of at least 32 bytes. Anything shorter counts as
// missing, so the routes answer "unavailable" instead of signing with a weak key.
export function usablePlaybackSecret(secret: string | undefined): secret is string {
  return !!secret && encoder.encode(secret).length >= 32;
}
