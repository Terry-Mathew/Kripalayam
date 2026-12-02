// Pre-generates the audio for the 70 static Scripture passages, one file per passage.
//
// Default (dry run): prints counts and the output path only. Makes no network calls and reads no key.
// --run: calls the voice service once per missing passage, one at a time, and writes each MP3.
//        Needs WAVESPEED_API_KEY (from .env.local). Real calls cost money. Run only when the owner asks.
//
// Run: bun scripts/generate-scripture-audio.ts
//      bun scripts/generate-scripture-audio.ts --run
//
// Never prints the API key, passage text, or any prayer text.
import { existsSync } from "node:fs";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { sourcedPassages, type SourcedPassage } from "../src/lib/scripture";
import { synthesizeSpeech, type SpeechOutcome } from "../src/lib/speech.server";

const OUTPUT_DIR = fileURLToPath(new URL("../public/audio/scripture", import.meta.url));
const OUTPUT_PATTERN = "public/audio/scripture/<id>.mp3";
const BUSY_RETRY_DELAY_MS = 20_000;
const BUSY_ATTEMPTS = 3;

type Language = "en" | "ml";

function languageOf(passage: SourcedPassage): Language {
  return passage.translation === "irv_ml" ? "ml" : "en";
}

// Must match scriptureIntro in src/routes/api/speech.ts, so pre-made clips sound like live ones.
function scriptureIntro(language: Language, passage: SourcedPassage) {
  const book = passage.reference.replace(/\s+\d+:[\d-]+$/, "");
  const verses = passage.verseEnd > passage.verseStart;
  return language === "ml"
    ? `ദൈവവചനം. ${book}, അദ്ധ്യായം ${passage.chapter}, വാക്യം ${passage.verseStart}${verses ? ` മുതൽ ${passage.verseEnd} വരെ` : ""}.`
    : `A reading from ${book}, chapter ${passage.chapter}, verse${verses ? `s ${passage.verseStart} to ${passage.verseEnd}` : ` ${passage.verseStart}`}.`;
}

// Same text the speech route sends for a scripture clip.
function spokenText(passage: SourcedPassage) {
  return `[reverently] ${scriptureIntro(languageOf(passage), passage)}\n\n[calmly] ${passage.text}`;
}

function outputFile(passage: SourcedPassage) {
  return `${OUTPUT_DIR}/${passage.id}.mp3`;
}

// Calls the voice service once. Busy responses wait and retry; any other failure is reported as a status.
async function synthesizeWithRetry(text: string, apiKey: string): Promise<SpeechOutcome> {
  let outcome: SpeechOutcome = { status: "unavailable" };
  for (let attempt = 1; attempt <= BUSY_ATTEMPTS; attempt += 1) {
    try {
      outcome = await synthesizeSpeech(text, apiKey);
    } catch {
      // Keep the message generic: an exception can carry details we never print.
      outcome = { status: "unavailable" };
    }
    if (outcome.status !== "busy") return outcome;
    if (attempt < BUSY_ATTEMPTS)
      await new Promise((resolve) => setTimeout(resolve, BUSY_RETRY_DELAY_MS));
  }
  return outcome;
}

function dryRun() {
  const english = sourcedPassages.filter((passage) => languageOf(passage) === "en");
  const malayalam = sourcedPassages.filter((passage) => languageOf(passage) === "ml");
  const characters = sourcedPassages.reduce(
    (total, passage) => total + [...spokenText(passage)].length,
    0,
  );
  const existing = sourcedPassages.filter((passage) => existsSync(outputFile(passage))).length;

  console.log("Scripture audio plan (dry run: no network calls, no key read)");
  console.log(`Total passages: ${sourcedPassages.length}`);
  console.log(`  English (web_en): ${english.length}`);
  console.log(`  Malayalam (irv_ml): ${malayalam.length}`);
  console.log(`Estimated characters spoken: ${characters}`);
  console.log(`Already generated: ${existing}`);
  console.log(`Still to generate: ${sourcedPassages.length - existing}`);
  console.log(`Output path: ${OUTPUT_PATTERN}`);
  console.log("Add --run to generate the missing clips. Real calls cost money.");
}

async function generate(apiKey: string) {
  await mkdir(OUTPUT_DIR, { recursive: true });
  let generated = 0;
  let skipped = 0;
  let failed = 0;

  // One request at a time keeps the run inside the voice service's concurrency limit.
  for (const passage of sourcedPassages) {
    const file = outputFile(passage);
    if (existsSync(file)) {
      skipped += 1;
      continue;
    }
    const outcome = await synthesizeWithRetry(spokenText(passage), apiKey);
    if (outcome.status !== "ok") {
      failed += 1;
      console.log(`${passage.id}: ${outcome.status}`);
      // Out of credits: every later request would fail the same way, so stop here.
      if (outcome.status === "credits") {
        console.log("Stopped: the voice service has no credits left.");
        break;
      }
      continue;
    }
    // Write under a temporary name first, so a crash never leaves a half-written file that looks finished.
    const temporary = `${file}.tmp`;
    await writeFile(temporary, outcome.audio);
    await rename(temporary, file);
    generated += 1;
    console.log(`${passage.id}: saved`);
  }

  console.log(`Generated ${generated}, already present ${skipped}, failed ${failed}.`);
  if (failed > 0) process.exitCode = 1;
}

if (!process.argv.includes("--run")) {
  dryRun();
} else {
  // The key is read only here, so a dry run never touches it.
  const apiKey = process.env["WAVESPEED_API_KEY"];
  if (!apiKey) {
    console.error("WAVESPEED_API_KEY is not set. Add it to .env.local, then run again.");
    process.exitCode = 1;
  } else {
    await generate(apiKey);
  }
}
