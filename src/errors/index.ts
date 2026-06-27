export class ConfigurationError extends Error {
  public readonly code = "CONFIGURATION_ERROR";
  public readonly suggestion: string;

  constructor(message: string, suggestion?: string) {
    super(message);
    this.name = "ConfigurationError";
    this.suggestion = suggestion ?? "Check the plugin or runtime configuration.";
  }
}

export class PluginError extends Error {
  public readonly code = "PLUGIN_ERROR";
  public readonly pluginName: string;
  public readonly suggestion: string;

  constructor(pluginName: string, message: string, suggestion?: string) {
    super(`[${pluginName}] ${message}`);
    this.name = "PluginError";
    this.pluginName = pluginName;
    this.suggestion = suggestion ?? "Check the plugin implementation.";
  }
}

export class ValidationError extends Error {
  public readonly code = "VALIDATION_ERROR";
  public readonly field?: string;
  public readonly suggestion: string;

  constructor(message: string, field?: string, suggestion?: string) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
    this.suggestion = suggestion ?? "Validate the input against the expected schema.";
  }
}

export class InitializationError extends Error {
  public readonly code = "INITIALIZATION_ERROR";
  public readonly component: string;
  public readonly suggestion: string;

  constructor(component: string, message: string, suggestion?: string) {
    super(`[${component}] ${message}`);
    this.name = "InitializationError";
    this.component = component;
    this.suggestion = suggestion ?? "Check the initialization parameters.";
  }
}

export class ShutdownError extends Error {
  public readonly code = "SHUTDOWN_ERROR";
  public readonly component: string;
  public readonly suggestion: string;

  constructor(component: string, message: string, suggestion?: string) {
    super(`[${component}] ${message}`);
    this.name = "ShutdownError";
    this.component = component;
    this.suggestion = suggestion ?? "Force shutdown may be required.";
  }
}

export class DependencyError extends Error {
  public readonly code = "DEPENDENCY_ERROR";
  public readonly dependency: string;
  public readonly suggestion: string;

  constructor(dependency: string, message: string, suggestion?: string) {
    super(`Missing dependency "${dependency}": ${message}`);
    this.name = "DependencyError";
    this.dependency = dependency;
    this.suggestion = suggestion ?? `Install the required package: npm install ${dependency}`;
  }
}

export class CompatibilityError extends Error {
  public readonly code = "COMPATIBILITY_ERROR";
  public readonly component: string;
  public readonly expected: string;
  public readonly actual: string;
  public readonly suggestion: string;

  constructor(component: string, expected: string, actual: string, message?: string, suggestion?: string) {
    super(message ?? `Version compatibility check failed for "${component}": expected ${expected}, got ${actual}`);
    this.name = "CompatibilityError";
    this.component = component;
    this.expected = expected;
    this.actual = actual;
    this.suggestion = suggestion ?? `Update ${component} to version ${expected} or later.`;
  }
}

export class TimeoutError extends Error {
  public readonly code = "TIMEOUT_ERROR";
  public readonly operation: string;
  public readonly timeoutMs: number;

  constructor(operation: string, timeoutMs: number) {
    super(`Operation "${operation}" timed out after ${timeoutMs}ms`);
    this.name = "TimeoutError";
    this.operation = operation;
    this.timeoutMs = timeoutMs;
  }
}

export class QueueError extends Error {
  public readonly code = "QUEUE_ERROR";
  public readonly suggestion: string;

  constructor(message: string, suggestion?: string) {
    super(message);
    this.name = "QueueError";
    this.suggestion = suggestion ?? "Check queue capacity and retry later.";
  }
}

export type SDKError =
  | ConfigurationError
  | PluginError
  | ValidationError
  | InitializationError
  | ShutdownError
  | DependencyError
  | CompatibilityError
  | TimeoutError
  | QueueError;
