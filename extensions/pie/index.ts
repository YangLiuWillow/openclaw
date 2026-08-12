import { defineSelfHostedOpenAICompatibleProvider } from "openclaw/plugin-sdk/provider-model-shared";
import {
  PIE_DEFAULT_API_KEY_ENV_VAR,
  PIE_DEFAULT_BASE_URL,
  PIE_MODEL_PLACEHOLDER,
  PIE_PROVIDER_LABEL,
} from "./api.js";

export default defineSelfHostedOpenAICompatibleProvider({
  id: "pie",
  label: PIE_PROVIDER_LABEL,
  hint: "Local Pie inference engine (programmable KV cache)",
  groupHint: "Local/self-hosted OpenAI-compatible",
  defaultBaseUrl: PIE_DEFAULT_BASE_URL,
  apiKeyEnvVar: PIE_DEFAULT_API_KEY_ENV_VAR,
  modelPlaceholder: PIE_MODEL_PLACEHOLDER,
  overrides: {
    buildUnknownModelHint: () =>
      "Pie requires authentication to be registered as a provider. " +
      'Set PIE_API_KEY (any value works) or run "openclaw configure". ' +
      "See: https://docs.openclaw.ai/providers/pie",
  },
});
