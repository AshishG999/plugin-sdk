import type { PluginMetadata } from "../metadata";
import type { PluginConfiguration, ConfigurationValidationResult } from "../configuration";
import type { VersionConstraint } from "../version";
import { satisfiesVersion, compareVersions } from "../version";
import { CompatibilityError } from "../errors";

export function validatePluginMetadata(metadata: PluginMetadata): string[] {
  const errors: string[] = [];
  if (!metadata.name || metadata.name.length === 0) {
    errors.push("Plugin name is required");
  }
  if (!metadata.version) {
    errors.push("Plugin version is required");
  }
  if (!metadata.description) {
    errors.push("Plugin description is required");
  }
  if (!metadata.type) {
    errors.push("Plugin type is required");
  }
  if (metadata.priority < 0 || metadata.priority > 100) {
    errors.push("Plugin priority must be between 0 and 100");
  }
  if (!metadata.capabilities || metadata.capabilities.length === 0) {
    errors.push("At least one capability is required");
  }
  return errors;
}

export function validatePluginConfiguration(
  config: PluginConfiguration,
  schema?: import("../configuration").PluginConfigSchema,
): ConfigurationValidationResult {
  const errors: import("../configuration").ConfigurationValidationError[] = [];

  if (!schema) {
    return { valid: true, errors: [] };
  }

  for (const required of schema.required ?? []) {
    if (!(required in config.options)) {
      errors.push({
        field: required,
        message: `Required field "${required}" is missing`,
        code: "MISSING_REQUIRED_FIELD",
      });
    }
  }

  for (const [key, prop] of Object.entries(schema.properties)) {
    const value = config.options[key];
    if (value === undefined) continue;

    if (prop.type === "number" && typeof value !== "number") {
      errors.push({
        field: key,
        message: `Expected number, got ${typeof value}`,
        code: "TYPE_MISMATCH",
      });
    }

    if (prop.validate && !prop.validate(value)) {
      errors.push({
        field: key,
        message: `Validation failed for "${key}"`,
        code: "VALIDATION_FAILED",
      });
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateVersionCompatibility(
  pluginSdkVersion: string,
  runtimeVersion: string,
  constraint: VersionConstraint,
): void {
  if (!satisfiesVersion(pluginSdkVersion, constraint.pluginSdk)) {
    throw new CompatibilityError(
      "plugin-sdk",
      `${constraint.pluginSdk.min ?? "any"} - ${constraint.pluginSdk.max ?? "any"}`,
      pluginSdkVersion,
    );
  }

  if (constraint.runtime.min && compareVersions(runtimeVersion, constraint.runtime.min) < 0) {
    throw new CompatibilityError(
      "runtime",
      constraint.runtime.min,
      runtimeVersion,
      `Runtime version ${runtimeVersion} is below the minimum required version ${constraint.runtime.min}`,
      `Upgrade @agstack/logger to >= ${constraint.runtime.min}`,
    );
  }
}

export function validatePluginDependencies(
  metadata: PluginMetadata,
  availablePlugins: string[],
): string[] {
  const errors: string[] = [];
  for (const dep of metadata.dependencies ?? []) {
    if (!availablePlugins.includes(dep)) {
      errors.push(`Required dependency "${dep}" is not available`);
    }
  }
  return errors;
}

export function isValidSemVer(version: string): boolean {
  return /^\d+\.\d+\.\d+(-[a-zA-Z0-9.]+)?(\+[a-zA-Z0-9.]+)?$/.test(version);
}

export function isValidPluginName(name: string): boolean {
  return /^@[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+$/.test(name);
}

export function validateAgainstSchema(
  data: Record<string, unknown>,
  schema: Record<string, { type: string; required?: boolean }>,
): string[] {
  const errors: string[] = [];
  for (const [key, rule] of Object.entries(schema)) {
    const value = data[key];
    if (rule.required && value === undefined) {
      errors.push(`Field "${key}" is required`);
      continue;
    }
    if (value === undefined) continue;
    if (rule.type === "number" && typeof value !== "number") {
      errors.push(`Field "${key}" must be a number`);
    }
    if (rule.type === "string" && typeof value !== "string") {
      errors.push(`Field "${key}" must be a string`);
    }
    if (rule.type === "boolean" && typeof value !== "boolean") {
      errors.push(`Field "${key}" must be a boolean`);
    }
  }
  return errors;
}
