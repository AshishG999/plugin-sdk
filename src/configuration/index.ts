import type { PluginType } from "../metadata";

export interface PluginConfiguration {
  enabled: boolean;
  priority: number;
  options: Record<string, unknown>;
}

export interface RuntimeConfiguration {
  debug?: boolean;
  queueMaxSize?: number;
  workerConcurrency?: number;
  workerPollIntervalMs?: number;
  shutdownTimeoutMs?: number;
  plugins?: Array<() => unknown>;
}

export interface StorageConfiguration {
  type: string;
  connection?: string;
  options?: Record<string, unknown>;
  retryCount?: number;
  batchSize?: number;
  flushIntervalMs?: number;
}

export interface AIConfiguration {
  provider: string;
  apiKey?: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
  timeoutMs?: number;
  batchSize?: number;
  costLimit?: number;
}

export interface NotificationConfiguration {
  channel: string;
  webhookUrl?: string;
  apiKey?: string;
  filters?: NotificationFilter[];
  throttleMs?: number;
}

export interface NotificationFilter {
  field: string;
  operator: "eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "in" | "contains" | "regex";
  value: unknown;
}

export interface PayloadConfiguration {
  maxBodySize?: number;
  previewSize?: number;
  captureContentTypes?: string[];
  maskFields?: string[];
  maskPatterns?: RegExp[];
  enableHashing?: boolean;
  enableThreatDetection?: boolean;
}

export interface SecurityConfiguration {
  maskFields?: string[];
  maskPatterns?: RegExp[];
  enableThreatDetection?: boolean;
  threatThreshold?: number;
  blockedHeaders?: string[];
}

export interface PluginConfigSchema {
  type: string;
  properties: Record<string, SchemaProperty>;
  required?: string[];
}

export interface SchemaProperty {
  type: "string" | "number" | "boolean" | "array" | "object";
  description?: string;
  default?: unknown;
  required?: boolean;
  example?: unknown;
  validate?: (value: unknown) => boolean;
}

export interface ConfigurationValidationResult {
  valid: boolean;
  errors: ConfigurationValidationError[];
}

export interface ConfigurationValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ConfigurationSchema {
  pluginSdkVersion: string;
  pluginType: PluginType;
  configSchema: PluginConfigSchema;
}

export const DEFAULT_PAYLOAD_CONFIG: PayloadConfiguration = {
  maxBodySize: 102_400,
  previewSize: 1024,
  captureContentTypes: ["application/json", "application/xml", "text/plain", "application/x-www-form-urlencoded"],
  maskFields: [
    "password", "secret", "token", "jwt", "authorization", "api_key",
    "credit_card", "ssn", "otp", "pin", "cvv", "access_token",
    "refresh_token", "private_key",
  ],
  enableHashing: true,
  enableThreatDetection: false,
};

export const DEFAULT_STORAGE_CONFIG: Partial<StorageConfiguration> = {
  retryCount: 3,
  batchSize: 100,
  flushIntervalMs: 5000,
};

export const DEFAULT_RUNTIME_CONFIG: Partial<RuntimeConfiguration> = {
  debug: false,
  queueMaxSize: 10_000,
  workerConcurrency: 4,
  workerPollIntervalMs: 100,
  shutdownTimeoutMs: 30_000,
};
