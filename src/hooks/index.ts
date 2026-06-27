export type HookPoint =
  | "beforeTransaction"
  | "afterTransaction"
  | "beforeQueue"
  | "afterQueue"
  | "beforeEnrichment"
  | "afterEnrichment"
  | "beforeStorage"
  | "afterStorage"
  | "beforePlugin"
  | "afterPlugin"
  | "beforeAI"
  | "afterAI"
  | "beforeNotification"
  | "afterNotification"
  | "beforeShutdown"
  | "afterShutdown"
  | "onError";

export type HookPriority = number;

export interface HookContext {
  hookPoint: HookPoint;
  pluginName: string;
  priority: HookPriority;
  startTime: number;
}

export type HookCancellation =
  | { cancelled: false }
  | { cancelled: true; reason: string };

export interface HookResult<TInput = unknown, TOutput = TInput> {
  context: HookContext;
  input: TInput;
  output: TOutput;
  cancellation: HookCancellation;
  durationMs: number;
  error?: Error;
}

export interface BeforeTransactionInput {
  transactionId: string;
  method: string;
  path: string;
  headers: Record<string, string>;
  contentType?: string;
}

export interface AfterTransactionInput {
  transactionId: string;
  statusCode: number;
  durationMs: number;
  error?: Error;
}

export interface BeforeStorageInput {
  transactionId: string;
  storagePlugin: string;
  retryCount: number;
}

export interface BeforeEnrichmentInput {
  transactionId: string;
  availableFields: string[];
}

export interface OnErrorInput {
  error: Error;
  source: string;
  transactionId?: string;
}

export interface HookPayloadMap {
  beforeTransaction: BeforeTransactionInput;
  afterTransaction: AfterTransactionInput;
  beforeQueue: { queueSize: number };
  afterQueue: { queueSize: number; processed: boolean };
  beforeEnrichment: BeforeEnrichmentInput;
  afterEnrichment: { transactionId: string; durationMs: number };
  beforeStorage: BeforeStorageInput;
  afterStorage: { transactionId: string; success: boolean; durationMs: number };
  beforePlugin: { pluginName: string; action: string };
  afterPlugin: { pluginName: string; action: string; durationMs: number };
  beforeAI: { transactionId?: string; model?: string };
  afterAI: { transactionId?: string; model?: string; durationMs: number };
  beforeNotification: { channel: string; transactionId?: string };
  afterNotification: { channel: string; success: boolean; durationMs: number };
  beforeShutdown: { reason?: string };
  afterShutdown: { uptimeMs: number };
  onError: OnErrorInput;
}
