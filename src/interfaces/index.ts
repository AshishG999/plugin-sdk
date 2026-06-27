import type { PluginMetadata } from "../metadata";
import type { IRuntimeContext } from "../context";
import type { HealthCheckResult } from "../health";
import type { PluginConfiguration } from "../configuration";

export type PluginState = "created" | "initializing" | "initialized" | "starting" | "running" | "pausing" | "paused" | "stopping" | "stopped" | "error";

export interface IPlugin {
  readonly metadata: PluginMetadata;
  readonly state: PluginState;

  initialize(context: IRuntimeContext, config?: PluginConfiguration): Promise<void>;
  validate(): Promise<boolean>;
  health(): Promise<HealthCheckResult>;
  start(): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  shutdown(): Promise<void>;
  dispose(): Promise<void>;
}

export interface IStoragePlugin extends IPlugin {
  save(transaction: unknown): Promise<void>;
  saveBatch(transactions: unknown[]): Promise<void>;
  flush(): Promise<void>;
  query?(filter: Record<string, unknown>): Promise<unknown[]>;
}

export interface IAIPlugin extends IPlugin {
  analyze(transaction: unknown): Promise<unknown>;
  analyzeBatch(transactions: unknown[]): Promise<unknown[]>;
  getModelInfo(): { name: string; version: string; capabilities: string[] };
}

export interface INotificationPlugin extends IPlugin {
  send(notification: NotificationPayload): Promise<boolean>;
  sendBatch(notifications: NotificationPayload[]): Promise<boolean[]>;
}

export interface NotificationPayload {
  channel: string;
  title: string;
  message: string;
  severity: "info" | "warning" | "error" | "critical";
  transactionId?: string;
  attachments?: Array<{ filename: string; content: string; contentType: string }>;
  metadata?: Record<string, unknown>;
}

export interface IFrameworkAdapter extends IPlugin {
  wrapServer(server: unknown): void;
  wrapHandler(handler: unknown): unknown;
  getFrameworkName(): string;
  getFrameworkVersion(): string;
}

export interface ISecurityPlugin extends IPlugin {
  analyzeRequest(request: unknown): Promise<SecurityAnalysisResult>;
  analyzeResponse(response: unknown): Promise<SecurityAnalysisResult>;
  getThreats(): SecurityThreatResult[];
}

export interface SecurityAnalysisResult {
  safe: boolean;
  threats: SecurityThreatResult[];
  maskingApplied: string[];
  score: number;
}

export interface SecurityThreatResult {
  type: string;
  confidence: number;
  details: string;
  field?: string;
}

export interface IPayloadPlugin extends IPlugin {
  capture(raw: unknown, options?: Record<string, unknown>): Promise<unknown>;
  classify(contentType: string, body: unknown): Promise<string>;
  mask(data: unknown, fields: string[]): Promise<unknown>;
  detectThreats(data: unknown): Promise<SecurityThreatResult[]>;
}

export interface IDatabaseObserver extends IPlugin {
  observeQuery(query: string, params?: unknown[]): Promise<void>;
  getSlowQueries(thresholdMs: number): Promise<unknown[]>;
  getQueryStats(): Promise<Record<string, number>>;
}

export interface IMetricsPlugin extends IPlugin {
  recordCounter(name: string, value: number, tags?: Record<string, string>): void;
  recordGauge(name: string, value: number, tags?: Record<string, string>): void;
  recordHistogram(name: string, value: number, tags?: Record<string, string>): void;
  getSnapshot(): Promise<Record<string, unknown>>;
}

export interface ICloudPlugin extends IPlugin {
  getRegion(): string;
  getAZ(): string;
  getInstanceId(): string;
  getTags(): Record<string, string>;
}

export interface ITracingPlugin extends IPlugin {
  startSpan(name: string, options?: Record<string, unknown>): unknown;
  endSpan(span: unknown): void;
  inject(context: unknown, carrier: Record<string, string>): void;
  extract(carrier: Record<string, string>): unknown;
}

export interface IAnalyticsPlugin extends IPlugin {
  track(event: string, properties?: Record<string, unknown>): Promise<void>;
  trackBatch(events: Array<{ event: string; properties?: Record<string, unknown> }>): Promise<void>;
}

export interface IEnricherPlugin extends IPlugin {
  enrich(transaction: unknown): Promise<unknown>;
  getEnrichedFields(): string[];
}
