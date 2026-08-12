---
summary: "Run OpenClaw with Pie (programmable local inference engine)"
read_when:
  - You want to run OpenClaw against a local Pie engine
  - You want KV-cache session reuse for fast local-model agent turns
title: "Pie"
---

[Pie](https://pie-project.org) is a programmable inference engine: models are
served by WASM "inferlets" with first-class control over the KV cache, which
lets consecutive agent turns of one session reuse the prompt prefix instead of
re-prefilling it. OpenClaw connects to Pie's OpenAI-compatible gateway using
the `openai-completions` API.

| Property         | Value                                      |
| ---------------- | ------------------------------------------ |
| Provider ID      | `pie`                                      |
| API              | `openai-completions` (OpenAI-compatible)   |
| Auth             | `PIE_API_KEY` environment variable         |
| Default base URL | `http://127.0.0.1:8080/v1`                 |
| Streaming usage  | Supported (`stream_options.include_usage`) |

## Getting started

1. Start the engine (serves `/v1/chat/completions`, `/v1/models`, `/health`):

   ```bash
   pie serve
   ```

2. Set `PIE_API_KEY` (any value works for a local engine; the key only feeds
   per-key attribution):

   ```bash
   export PIE_API_KEY=local
   ```

3. Configure the provider. Minimal `openclaw.json`:

   ```json5
   {
     models: {
       providers: {
         pie: {
           baseUrl: "http://127.0.0.1:8080/v1",
           apiKey: "${PIE_API_KEY}",
           api: "openai-completions",
           models: [
             {
               id: "qwen3-0.6b",
               name: "Qwen3 0.6B (Pie)",
               reasoning: false,
               input: ["text"],
               cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
               // MUST match the engine's max_model_len: OpenClaw's context
               // preflight is what prevents prompts Pie would refuse.
               contextWindow: 32768,
               maxTokens: 8192,
               compat: {
                 // Send prompt_cache_key (= sessionId:boundaryCount): Pie
                 // keys sticky routing and KV-session reuse on it.
                 supportsPromptCacheKey: true,
                 // Session headers for sticky routing on the SDK path.
                 sendSessionAffinityHeaders: true,
               },
             },
           ],
         },
       },
     },
     agents: { defaults: { model: "pie/qwen3-0.6b" } },
   }
   ```

4. Route OpenClaw to it: `openclaw agent exec "hello" --model pie/qwen3-0.6b`.

## Auto-starting the engine

Let OpenClaw spawn and health-check `pie serve` on demand:

```json5
models: {
  providers: {
    pie: {
      // …as above…
      localService: {
        command: "/usr/local/bin/pie",
        args: ["serve"],
        healthUrl: "http://127.0.0.1:8080/health",
        // Model load can take a while on first start.
        readyTimeoutMs: 180000,
      },
    },
  },
}
```

## Notes for local models

- **Lean tool surface**: onboarding auto-enables
  `agents.defaults.experimental.localModelLean` for Pie routes; small local
  models handle the reduced tool surface far better than the full catalog.
- **Reasoning models**: set `reasoning: true` on the model entry — Pie streams
  thinking as `reasoning_content` deltas, which OpenClaw only surfaces for
  reasoning-capable models.
- **Context overflow**: Pie answers a standard `context_length_exceeded` 400
  when a prompt can never fit; OpenClaw classifies it as context overflow and
  compacts the session instead of failing. Keep `contextWindow` equal to the
  engine's `max_model_len` so OpenClaw's own preflight fires first.
- **Timeouts**: model cold-load can exceed the default watchdogs; raise
  `models.providers.pie.timeoutSeconds` if first turns time out.

## Troubleshooting

- `curl http://127.0.0.1:8080/health` — engine liveness.
- `curl http://127.0.0.1:8080/v1/models` — discovery endpoint OpenClaw uses.
- `openclaw infer model run --local --model pie/<model> --prompt "Reply with exactly: pong" --json`
  — one model call without agent tools.
- If tool calls degrade on a small model, see the
  [local models guide](/gateway/local-models) debug ladder.
