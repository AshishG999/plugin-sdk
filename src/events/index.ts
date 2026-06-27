export type RuntimeEventType =
  | "runtime.started"
  | "runtime.shutdown"
  | "runtime.booted"
  | "runtime.stopping"
  | "runtime.stopped"
  | "runtime.error"
  | "transaction.created"
  | "transaction.completed"
  | "transaction.enriched"
  | "transaction.dropped"
  | "queue.enqueued"
  | "queue.dequeued"
  | "queue.backpressure"
  | "queue.drained"
  | "queue.overflow"
  | "worker.started"
  | "worker.stopped"
  | "worker.error"
  | "worker.backpressure"
  | "plugin.loaded"
  | "plugin.initialized"
  | "plugin.failed"
  | "plugin.shutdown"
  | "plugin.health"
  | "plugin.error"
  | "enrichment.started"
  | "enrichment.completed"
  | "enrichment.failed"
  | "storage.saved"
  | "storage.failed"
  | "storage.flushed"
  | "ai.started"
  | "ai.completed"
  | "ai.failed"
  | "notification.sent"
  | "notification.failed"
  | "hook.before"
  | "hook.after"
  | "hook.error"
  | "security.threat"
  | "security.masked"
  | "configuration.changed"
  | "configuration.invalid";

export type EventPriority = 0 | 1 | 2 | 3;

export interface EventMetadata {
  id: string;
  timestamp: number;
  source: string;
  priority: EventPriority;
  correlationId?: string;
  causationId?: string;
}

export interface RuntimeStartedPayload {
  version: string;
  startedAt: number;
  nodeVersion: string;
  platform: string;
}

export interface RuntimeShutdownPayload {
  uptimeMs: number;
  reason?: string;
}

export interface TransactionCreatedPayload {
  transactionId: string;
  correlationId: string;
  traceId: string;
  method: string;
  path: string;
}

export interface TransactionCompletedPayload {
  transactionId: string;
  correlationId: string;
  traceId: string;
  statusCode: number;
  durationMs: number;
}

export interface TransactionEnrichedPayload {
  transactionId: string;
  correlationId: string;
  bodyHash?: string;
  clientInfo?: Record<string, unknown>;
  geoInfo?: Record<string, unknown>;
}

export interface QueueBackpressurePayload {
  queueSize: number;
  processingCount: number;
  droppedTransactionId?: string;
}

export interface PluginEventPayload {
  pluginName: string;
  pluginType: string;
  pluginVersion: string;
  durationMs?: number;
  error?: string;
}

export interface StorageEventPayload {
  pluginName: string;
  transactionId?: string;
  batchSize?: number;
  durationMs?: number;
  error?: string;
}

export interface AIEventPayload {
  pluginName: string;
  transactionId?: string;
  model?: string;
  tokensUsed?: number;
  durationMs?: number;
  error?: string;
}

export interface NotificationEventPayload {
  pluginName: string;
  channel: string;
  transactionId?: string;
  success: boolean;
  durationMs?: number;
  error?: string;
}

export interface SecurityThreatPayload {
  transactionId: string;
  threatType: string;
  confidence: number;
  details: string;
  source: string;
}

export interface EnrichmentEventPayload {
  transactionId: string;
  durationMs: number;
  enrichedFields: string[];
  error?: string;
}

export type EventPayloadMap = {
  "runtime.started": RuntimeStartedPayload;
  "runtime.shutdown": RuntimeShutdownPayload;
  "runtime.booted": Record<string, never>;
  "runtime.stopping": { reason?: string };
  "runtime.stopped": { uptimeMs: number };
  "runtime.error": { message: string; stack?: string };
  "transaction.created": TransactionCreatedPayload;
  "transaction.completed": TransactionCompletedPayload;
  "transaction.enriched": TransactionEnrichedPayload;
  "transaction.dropped": { transactionId: string; reason: string };
  "queue.enqueued": { transactionId: string; queueSize: number };
  "queue.dequeued": { transactionId: string; queueSize: number };
  "queue.backpressure": QueueBackpressurePayload;
  "queue.drained": { itemsProcessed: number; durationMs: number };
  "queue.overflow": { droppedTransactionId?: string };
  "worker.started": { workerId: string; concurrency: number };
  "worker.stopped": { workerId: string; processed: number };
  "worker.error": { workerId: string; error: string; retriesLeft: number };
  "worker.backpressure": { workerId: string; queueSize: number };
  "plugin.loaded": PluginEventPayload;
  "plugin.initialized": PluginEventPayload;
  "plugin.failed": PluginEventPayload;
  "plugin.shutdown": PluginEventPayload;
  "plugin.health": PluginEventPayload & { healthy: boolean; message?: string };
  "plugin.error": PluginEventPayload;
  "enrichment.started": EnrichmentEventPayload;
  "enrichment.completed": EnrichmentEventPayload;
  "enrichment.failed": EnrichmentEventPayload;
  "storage.saved": StorageEventPayload;
  "storage.failed": StorageEventPayload;
  "storage.flushed": StorageEventPayload;
  "ai.started": AIEventPayload;
  "ai.completed": AIEventPayload;
  "ai.failed": AIEventPayload;
  "notification.sent": NotificationEventPayload;
  "notification.failed": NotificationEventPayload;
  "hook.before": { hookName: string; pluginName: string };
  "hook.after": { hookName: string; pluginName: string; durationMs: number };
  "hook.error": { hookName: string; pluginName: string; error: string };
  "security.threat": SecurityThreatPayload;
  "security.masked": { transactionId: string; fieldsMasked: number };
  "configuration.changed": { key: string; oldValue?: unknown; newValue?: unknown };
  "configuration.invalid": { key: string; reason: string; value?: unknown };
};

export interface BusEvent<T extends RuntimeEventType = RuntimeEventType> {
  readonly type: T;
  readonly payload: EventPayloadMap[T];
  readonly metadata: EventMetadata;
}
