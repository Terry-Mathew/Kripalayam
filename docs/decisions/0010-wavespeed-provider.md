# 0010 — WaveSpeed as the single AI provider

**Status:** Proposed · 2026-12-02 · the owner's choice; needs the probe results and the privacy decision below

Replaces the provider rows of [0001](0001-tech-stack.md): OpenAI direct and ElevenLabs direct.

## Decision

One key, `WAVESPEED_API_KEY`, for both jobs:

| Job            | WaveSpeed service                                                                               | What changes in code                                                                                                               |
| -------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Prayer writing | OpenAI-compatible LLM endpoint `https://llm.wavespeed.ai/v1` (Responses API)                    | `createOpenAI({ apiKey, baseURL })` and a `openai/…` model ID. The prompt, validation and safety logic stay as they are            |
| Voice          | `POST https://api.wavespeed.ai/api/v3/elevenlabs/eleven-v3` with `voice_id` = the owner's voice | The task API replaces the direct stream. Use `enable_sync_mode` + `enable_base64_output`, decode, return MP3, then delete the task |

Sources: <https://wavespeed.ai/docs/llm-service-overview>, <https://wavespeed.ai/docs/sync-mode>, <https://wavespeed.ai/docs/base64-output>, <https://wavespeed.ai/docs/delete-task>.

### Why it helps

- One account, one bill, one key to rotate.
- WaveSpeed's voice gateway might allow the chosen Voice Library voice without upgrading the ElevenLabs plan (card `D-6`). The probe checks this.

## Things that must be true before switching (probe: `bun scripts/probe-wavespeed.ts`)

1. An OpenAI GPT model is listed at `/v1/models`.
2. **Structured output works.** The app relies on JSON-schema output (`safety`, `prayer`, `spokenPrayer`, `passageId`). WaveSpeed's docs don't mention `response_format`. Without it, the safety field can't be trusted, and the switch is a no-go.
3. The owner's voice ID `9vXHtvwThRIkqqC4GqoK` works through WaveSpeed in English and Malayalam.
4. Sync mode returns audio within about 20 s for a short prayer.

**Avoid `wavespeed-ai/any-llm`.** It has no GPT models, no structured output, and silently falls back to DeepSeek if a model ID is wrong.

## Privacy consequences (owner decision)

| Topic                           | OpenAI + ElevenLabs direct (today)  | Through WaveSpeed                                                                                                                |
| ------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Who sees the de-identified need | OpenAI                              | WaveSpeed (Singapore / Hong Kong entities), then the model provider                                                              |
| Retention                       | OpenAI `store: false`               | No zero-retention option documented; generated audio kept "up to 7 days" unless the task is deleted; usage logs kept "as needed" |
| Training                        | OpenAI API data not used by default | No explicit "not used for training" statement; ToS 11.5 allows aggregated, anonymized use to improve the service                 |
| Sub-processors                  | Named                               | Not named in the privacy policy                                                                                                  |

**What must change if the owner accepts:** the in-app privacy text currently says _"The AI providers keep no copy of these words and do not train on them"_ (`src/components/prayer-dialog.tsx:160–161`). That would no longer be verifiable, so it must be rewritten to say what is actually true. Changing privacy wording needs the owner's approval (`AGENTS.md`). De-identification still runs first, so only placeholder text is sent.

## Operational limits

- **Rate tiers:** the Bronze tier allows only **5 tasks/min and 2 at once** across the account. Two people pressing Listen at the same moment would hit that. Top up to Silver (500/min, 300 concurrent) before launch (card `D-8`).
- **Errors:** check `error` even on HTTP 200, and treat code `1407` as `credits`. HTTP 429 maps to `busy`. A sync-mode timeout returns HTTP 200 with `status: "processing"`; treat it as `unavailable` and delete the task.
- **Don't retry submits blindly.** A dropped response may still have been billed.

## Revisit when

- WaveSpeed publishes a zero-retention option or a no-training commitment (it improves the privacy row), or
- Structured output or voice quality fails the eval (`Q-1`, `Q-2`). Then go back to direct providers.
