# Pie provider

Bundled provider plugin for [Pie](https://pie-project.org), a programmable
local inference engine with an OpenAI-compatible gateway
(`/v1/chat/completions`, `/v1/models`, `/health`; default
`http://127.0.0.1:8080/v1`).

Registered via `defineSelfHostedOpenAICompatibleProvider` — onboarding,
`/v1/models` discovery, and the model picker come from the shared
self-hosted flow. Docs: `docs/providers/pie.md` (includes the recommended
`compat` block — `supportsPromptCacheKey` + `sendSessionAffinityHeaders` —
which Pie uses for sticky routing and KV-session reuse, and the
`contextWindow` = engine `max_model_len` rule).
