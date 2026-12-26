import "server-only";

export type AiProviderId = "gemini" | "groq" | "openrouter" | "nvidia" | "opencode";

export interface AiProviderConfig {
  id: AiProviderId;
  label: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  extraHeaders?: Record<string, string>;
}

export interface AiProviderStatus {
  id: AiProviderId;
  label: string;
  configured: boolean;
  model: string | null;
  baseUrl: string;
}

const DEFAULT_ORDER: AiProviderId[] = ["groq", "gemini", "openrouter", "nvidia", "opencode"];

const PROVIDER_META: Record<
  AiProviderId,
  {
    label: string;
    keyEnv: string;
    modelEnv: string;
    baseUrlEnv: string;
    defaultBaseUrl: string;
    defaultModel: string;
  }
> = {
  groq: {
    label: "Groq",
    keyEnv: "GROQ_API_KEY",
    modelEnv: "GROQ_MODEL",
    baseUrlEnv: "GROQ_BASE_URL",
    defaultBaseUrl: "https://api.groq.com/openai/v1",
    defaultModel: "openai/gpt-oss-120b",
  },
  gemini: {
    label: "Google Gemini",
    keyEnv: "GEMINI_API_KEY",
    modelEnv: "GEMINI_MODEL",
    baseUrlEnv: "GEMINI_BASE_URL",
    defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    defaultModel: "gemini-3.1-flash-lite",
  },
  openrouter: {
    label: "OpenRouter",
    keyEnv: "OPENROUTER_API_KEY",
    modelEnv: "OPENROUTER_MODEL",
    baseUrlEnv: "OPENROUTER_BASE_URL",
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    defaultModel: "openrouter/auto",
  },
  nvidia: {
    label: "NVIDIA NIM",
    keyEnv: "NVIDIA_API_KEY",
    modelEnv: "NVIDIA_MODEL",
    baseUrlEnv: "NVIDIA_BASE_URL",
    defaultBaseUrl: "https://integrate.api.nvidia.com/v1",
    defaultModel: "nvidia/nemotron-3.5-lightning-30b-a3b",
  },
  opencode: {
    label: "OpenCode Inference",
    keyEnv: "OPENCODE_API_KEY",
    modelEnv: "OPENCODE_MODEL",
    baseUrlEnv: "OPENCODE_BASE_URL",
    defaultBaseUrl: "https://opencode.ai/inference/openai/v1",
    defaultModel: "",
  },
};

function normalizeBaseUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, "");
}

function getProviderOrder(): AiProviderId[] {
  const raw = process.env.AI_PROVIDER_ORDER;
  if (!raw || raw.trim().length === 0) {
    return DEFAULT_ORDER;
  }

  const validSet = new Set<AiProviderId>(DEFAULT_ORDER);
  const parsed = raw
    .split(",")
    .map((entry) => entry.trim().toLowerCase() as AiProviderId)
    .filter((entry) => validSet.has(entry));

  if (parsed.length === 0) {
    return DEFAULT_ORDER;
  }

  // Ensure uniqueness while preserving configured priority order.
  return Array.from(new Set(parsed));
}

export function isAiDiagnosticEnabled(): boolean {
  return process.env.AI_DIAGNOSTIC_ENABLED?.trim().toLowerCase() === "true";
}

function buildProviderConfig(id: AiProviderId): AiProviderConfig | null {
  const meta = PROVIDER_META[id];
  const apiKey = process.env[meta.keyEnv]?.trim() ?? "";
  if (apiKey.length === 0) {
    return null;
  }

  const model = process.env[meta.modelEnv]?.trim() || meta.defaultModel;
  if (model.length === 0) {
    // OpenCode requires an explicit model name from your Console subscription.
    return null;
  }

  const baseUrl = normalizeBaseUrl(process.env[meta.baseUrlEnv] || meta.defaultBaseUrl);

  const extraHeaders: Record<string, string> = {};
  if (id === "openrouter") {
    const siteUrl = process.env.SITE_URL?.trim();
    if (siteUrl) {
      extraHeaders["HTTP-Referer"] = siteUrl;
    }
    extraHeaders["X-Title"] = "Vector One";
  }

  return {
    id,
    label: meta.label,
    apiKey,
    baseUrl,
    model,
    extraHeaders: Object.keys(extraHeaders).length > 0 ? extraHeaders : undefined,
  };
}

/**
 * Returns configured AI providers in failover priority order.
 * Never logs or returns secrets to client components.
 */
export function getConfiguredAiProviders(): AiProviderConfig[] {
  const order = getProviderOrder();
  const configs: AiProviderConfig[] = [];
  for (const id of order) {
    const cfg = buildProviderConfig(id);
    if (cfg) {
      configs.push(cfg);
    }
  }
  return configs;
}

/**
 * Safe metadata snapshot for /admin/settings — exposes zero secret values.
 */
export function getAiLayerStatus(): {
  enabled: boolean;
  priorityOrder: AiProviderId[];
  providers: AiProviderStatus[];
  ready: boolean;
} {
  const priorityOrder = getProviderOrder();
  const providers: AiProviderStatus[] = priorityOrder.map((id) => {
    const meta = PROVIDER_META[id];
    const hasKey = (process.env[meta.keyEnv]?.trim().length ?? 0) > 0;
    const model = process.env[meta.modelEnv]?.trim() || meta.defaultModel || null;
    const configured = hasKey && model !== null;
    const baseUrl = normalizeBaseUrl(process.env[meta.baseUrlEnv] || meta.defaultBaseUrl);

    return {
      id,
      label: meta.label,
      configured,
      model: configured ? model : null,
      baseUrl,
    };
  });

  const enabled = isAiDiagnosticEnabled();
  const ready = enabled && providers.some((p) => p.configured);

  return {
    enabled,
    priorityOrder,
    providers,
    ready,
  };
}
