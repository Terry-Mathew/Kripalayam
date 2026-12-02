// Proves WaveSpeed deletes a voice recording when asked.
// Run: bun scripts/verify-voice-deletion.ts
// Makes one short recording of fixed, invented text, confirms its file is downloadable,
// deletes the task the same way the app does, then checks the task and file are gone.
const key = process.env["WAVESPEED_API_KEY"];
if (!key) throw new Error("WAVESPEED_API_KEY missing in .env.local");
const auth = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
const api = "https://api.wavespeed.ai/api/v3";

const made = await (
  await fetch(`${api}/elevenlabs/eleven-v3`, {
    method: "POST",
    headers: auth,
    body: JSON.stringify({
      text: "Peace be with you.",
      voice_id: "9vXHtvwThRIkqqC4GqoK",
      enable_sync_mode: true,
    }),
  })
).json();
const id: string = made.data?.id;
const file: string = made.data?.outputs?.[0];
console.log(`1. recording made: status=${made.data?.status}, file hosted at ${new URL(file).host}`);
console.log(`2. file downloadable before delete: HTTP ${(await fetch(file)).status}`);

const deleted = await fetch(`${api}/predictions/delete`, {
  method: "POST",
  headers: auth,
  body: JSON.stringify({ ids: [id] }),
});
console.log(
  `3. delete request: HTTP ${deleted.status} ${JSON.stringify(await deleted.json()).slice(0, 120)}`,
);

const result = await fetch(`${api}/predictions/${id}/result`, { headers: auth });
const body = await result.json().catch(() => null);
console.log(
  `4. task after delete: HTTP ${result.status}, status=${body?.data?.status ?? "-"}, outputs=${JSON.stringify(body?.data?.outputs ?? null)}`,
);
for (const wait of [0, 30]) {
  if (wait) await new Promise((r) => setTimeout(r, wait * 1000));
  const again = await fetch(file);
  console.log(
    `5. file after delete (+${wait}s): HTTP ${again.status}${again.ok ? ` (${(await again.arrayBuffer()).byteLength} bytes still served)` : ""}`,
  );
}
