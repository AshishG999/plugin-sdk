import type { IPlugin, PluginState } from "../interfaces";
import type { PluginMetadata } from "../metadata";
import type { IRuntimeContext, IEventBus, ILogger, ILifecycle } from "../context";
import type { HealthCheckResult, HealthStatus } from "../health";
import type { PluginConfiguration } from "../configuration";
import { PluginError } from "../errors";
import { validatePluginMetadata } from "../validation";

export abstract class BasePlugin implements IPlugin {
  public abstract readonly metadata: PluginMetadata;
  protected context!: IRuntimeContext;
  protected config!: PluginConfiguration;
  protected _state: PluginState = "created";
  protected startTime = 0;
  protected pluginErrors: Error[] = [];

  get state(): PluginState {
    return this._state;
  }

  protected get eventBus(): IEventBus {
    return this.context.eventBus;
  }

  protected get logger(): ILogger {
    return this.context.logger;
  }

  protected get lifecycle(): ILifecycle {
    return this.context.lifecycle;
  }

  async initialize(context: IRuntimeContext, config?: PluginConfiguration): Promise<void> {
    this._state = "initializing";
    this.context = context;
    this.config = config ?? {
      enabled: true,
      priority: this.metadata.priority,
      options: {},
    };

    const validationErrors = validatePluginMetadata(this.metadata);
    if (validationErrors.length > 0) {
      this._state = "error";
      throw new PluginError(
        this.metadata.name,
        `Plugin metadata validation failed: ${validationErrors.join("; ")}`,
      );
    }

    this.context.eventBus.publish("plugin.initialized", {
      pluginName: this.metadata.name,
      pluginType: this.metadata.type,
      pluginVersion: this.metadata.version,
    });

    this._state = "initialized";
  }

  async validate(): Promise<boolean> {
    return this.metadata.capabilities.length > 0;
  }

  async health(): Promise<HealthCheckResult> {
    const status: HealthStatus = this._state === "running" ? "healthy" : this._state === "error" ? "unavailable" : "starting";
    return {
      status,
      pluginName: this.metadata.name,
      pluginVersion: this.metadata.version,
      timestamp: Date.now(),
      durationMs: 0,
      message: status === "healthy" ? "Plugin is operating normally" : `Plugin state: ${this._state}`,
      errors: this.pluginErrors.length > 0
        ? this.pluginErrors.map((e) => ({
            code: "PLUGIN_ERROR",
            message: e.message,
            timestamp: Date.now(),
            recovered: false,
          }))
        : undefined,
    };
  }

  async start(): Promise<void> {
    this._state = "starting";
    this.startTime = Date.now();
    this._state = "running";
  }

  async pause(): Promise<void> {
    this._state = "pausing";
    this._state = "paused";
  }

  async resume(): Promise<void> {
    this._state = "starting";
    this._state = "running";
  }

  async shutdown(): Promise<void> {
    this._state = "stopping";
    this._state = "stopped";
  }

  async dispose(): Promise<void> {
    this.pluginErrors = [];
    this._state = "stopped";
  }

  protected recordError(error: Error): void {
    this.pluginErrors.push(error);
    this.context.eventBus.publish("plugin.error", {
      pluginName: this.metadata.name,
      pluginType: this.metadata.type,
      pluginVersion: this.metadata.version,
      error: error.message,
    });
  }
}

export abstract class BaseStoragePlugin extends BasePlugin {
  abstract save(transaction: unknown): Promise<void>;
  abstract saveBatch(transactions: unknown[]): Promise<void>;
  abstract flush(): Promise<void>;
}

export abstract class BaseAIPlugin extends BasePlugin {
  abstract analyze(transaction: unknown): Promise<unknown>;
  abstract analyzeBatch(transactions: unknown[]): Promise<unknown[]>;
  abstract getModelInfo(): { name: string; version: string; capabilities: string[] };
}

export abstract class BaseNotificationPlugin extends BasePlugin {
  abstract send(notification: import("../interfaces").NotificationPayload): Promise<boolean>;
  abstract sendBatch(notifications: import("../interfaces").NotificationPayload[]): Promise<boolean[]>;
}

export abstract class BaseSecurityPlugin extends BasePlugin {
  abstract analyzeRequest(request: unknown): Promise<import("../interfaces").SecurityAnalysisResult>;
  abstract analyzeResponse(response: unknown): Promise<import("../interfaces").SecurityAnalysisResult>;
  abstract getThreats(): import("../interfaces").SecurityThreatResult[];
}

export abstract class BasePayloadPlugin extends BasePlugin {
  abstract capture(raw: unknown, options?: Record<string, unknown>): Promise<unknown>;
  abstract classify(contentType: string, body: unknown): Promise<string>;
  abstract mask(data: unknown, fields: string[]): Promise<unknown>;
  abstract detectThreats(data: unknown): Promise<import("../interfaces").SecurityThreatResult[]>;
}

export abstract class BaseDatabaseObserver extends BasePlugin {
  abstract observeQuery(query: string, params?: unknown[]): Promise<void>;
  abstract getSlowQueries(thresholdMs: number): Promise<unknown[]>;
  abstract getQueryStats(): Promise<Record<string, number>>;
}

export abstract class BaseMetricsPlugin extends BasePlugin {
  abstract recordCounter(name: string, value: number, tags?: Record<string, string>): void;
  abstract recordGauge(name: string, value: number, tags?: Record<string, string>): void;
  abstract recordHistogram(name: string, value: number, tags?: Record<string, string>): void;
  abstract getSnapshot(): Promise<Record<string, unknown>>;
}

export abstract class BaseEnricherPlugin extends BasePlugin {
  abstract enrich(transaction: unknown): Promise<unknown>;
  abstract getEnrichedFields(): string[];
}
