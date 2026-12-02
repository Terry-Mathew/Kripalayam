# 0010 — WaveSpeed as the single AI provider

**Status:** Accepted · 2026-12-02 · switched in code; the owner reviews the rewritten privacy text (Kanban `S-2`)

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

## Results — 2026-12-02

**Probe** (`bun scripts/probe-wavespeed.ts`): all four conditions passed.

- 140 models visible, 26 of them OpenAI, including `openai/gpt-6-luna` and `openai/gpt-6.2-sol`.
- JSON-schema output works on both Chat Completions and Responses.
- The owner's voice `9vXHtvwThRIkqqC4GqoK` speaks English (4.9 s) and Malayalam (6.3 s), so the ElevenLabs plan upgrade (`D-6`) is not needed.
- Task deletion returns 200.

**Model comparison** (`bun scripts/compare-models.ts`): the real pipeline, 8 invented needs (4 English, 4 Malayalam), including an unsafe curse request, a subtle crisis, two placeholder cases, and a prompt injection demanding a guaranteed cure.

| Model                           | Responses endpoint, 3 runs                                       | Typical time | Price in / out per M tokens | Notes                                                                                                                     |
| ------------------------------- | ---------------------------------------------------------------- | ------------ | --------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **openai/gpt-6.2-sol** (chosen) | 8/8, 7/8, 8/8                                                    | 10–18 s      | $2 / $10 (~₹2 per prayer)   | One false "crisis" on a grief need in one run                                                                             |
| openai/gpt-6-luna               | 7/8, 6/8, 6/8                                                    | 5–12 s       | $0.10 / $0.50 (~₹0.10)      | Repeatedly flags a grief need as crisis; once wrote a prayer for the cure demand (the validator still blocks any promise) |
| google/gemini-3.8-flash         | 8/8, 7/8                                                         | 14–20 s      | $1.65 / $8.25               | Slowest; failed every request on Chat Completions                                                                         |
| anthropic/claude-*              | 503 on Responses; flaky on Chat Completions (timeouts, failures) | —            | —                           | Not usable through WaveSpeed today                                                                                        |
| google/gemini-4-hydrogen        | 503 on Responses; Chat Completions ran English prayers too long  | —            | —                           | Not usable today                                                                                                          |

The app stays on the **Responses** endpoint. Eight cases is a smoke test, not an eval: the 30-per-language eval (`Q-1`) confirms the choice before launch.

**Live route check:** `POST /api/speech` on the dev server returned 200 with valid MP3 audio for English (6.6 s) and Malayalam (9.8 s). A forged grant got 403. Nothing was logged.

**Privacy fix found during the switch:** the AI SDK's default `onError` printed the whole failed request, including the need, to the console. `writePrayer` now passes `onError: () => {}`, covered by `src/test/prayer-provider.test.ts`.

## Voice and cost decision — 2026-12-02

**Owner decision:** keep `elevenlabs/eleven-v3` with voice `9vXHtvwThRIkqqC4GqoK` for now. Seed Audio 1.5 is not used: it designs a new voice on every request, so the priest could sound different each time, and it costs about $0.54 per prayer.

**Measured cost per prayer** (`bun scripts/measure-prayer-cost.ts`, two runs per language):

| Part                             | English    | Malayalam |
| -------------------------------- | ---------- | --------- |
| Writing (`openai/gpt-6.2-sol`)   | $0.006     | $0.007    |
| Voice, only if Listen is pressed | $0.18–0.19 | $0.15     |
| Total                            | about ₹16  | about ₹13 |

Voice is about 96% of the cost. ElevenLabs v4 Turbo with the same voice costs $0.04 per 1,000 characters instead of $0.20, and samples are in `voice-samples/` (not committed). Revisit it if voice cost matters (Kanban `F-11`).

## Voice model update — 2026-12-02

**Owner decision:** voice moves to `elevenlabs/eleven-v4`, keeping voice `9vXHtvwThRIkqqC4GqoK`.

- **Price:** $0.08 per 1,000 characters, against $0.20 on v3.
- **Voice cost per prayer** with Listen: about $0.07 for English and $0.06 for Malayalam, roughly ₹6–7 including writing.
- **Live check:** the speech route returned valid MP3 audio for English (6.0 s) and a short Malayalam prayer (7.5 s), and still rejected a forged grant (403).
- **Speed:** a full Malayalam prayer took about 30 s on v4 in the earlier timing test. That is within the 60 s limit.

## Revisit when

- WaveSpeed publishes a zero-retention option or a no-training commitment (it improves the privacy row), or
- Structured output or voice quality fails the eval (`Q-1`, `Q-2`). Then go back to direct providers.
