export type TransactionStatus = "pending" | "in_progress" | "completed" | "error" | "timeout";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS" | "CONNECT" | "TRACE";

export interface RawRequestInfo {
  timestamp: number;
  method: HttpMethod;
  protocol: string;
  httpVersion: string;
  host: string;
  url: string;
  originalUrl: string;
  path: string;
  query: Record<string, string | string[]>;
  params: Record<string, string>;
  headers: Record<string, string>;
  cookies: Record<string, string>;
  authorization?: string;
  contentType?: string;
  contentLength?: number;
  requestId: string;
  correlationId: string;
  traceId: string;
  clientIp: string;
  proxyHeaders: Record<string, string>;
  userAgent?: string;
  language?: string;
  accept?: string;
  origin?: string;
  referer?: string;
}

export interface RawResponseInfo {
  statusCode: number;
  statusMessage: string;
  headers: Record<string, string>;
  contentType?: string;
  responseSize?: number;
  executionTime: number;
  latency: number;
  compression?: string;
  cacheHeaders?: Record<string, string>;
  endTimestamp: number;
}

export interface RawTransaction {
  id: string;
  correlationId: string;
  traceId: string;
  status: TransactionStatus;
  request: RawRequestInfo;
  response?: RawResponseInfo;
  errors: ErrorEventData[];
  events: TimelineEventData[];
  metadata: Record<string, unknown>;
  startedAt: number;
  completedAt?: number;
  duration?: number;
}

export interface EnrichedRequestInfo extends RawRequestInfo {
  bodySize?: number;
  bodyText?: string;
  bodyHash?: string;
  bodyTruncated?: boolean;
  bodyPreview?: string;
}

export interface EnrichedResponseInfo extends RawResponseInfo {
  bodyText?: string;
  bodyHash?: string;
  bodyTruncated?: boolean;
  bodyPreview?: string;
}

export interface ClientInfo {
  browser?: string;
  browserVersion?: string;
  os?: string;
  osVersion?: string;
  deviceType?: string;
  deviceVendor?: string;
  deviceModel?: string;
  platform?: string;
  architecture?: string;
  userAgent: string;
  ipAddress: string;
}

export interface GeoInfo {
  ip: string;
  city?: string;
  region?: string;
  country?: string;
  isp?: string;
  asn?: string;
  timezone?: string;
  latitude?: number;
  longitude?: number;
  isProxy?: boolean;
  isVpn?: boolean;
  proxyType?: string;
}

export interface PerformanceInfo {
  executionTime: number;
  memoryUsage: MemoryUsage;
  heapUsage: HeapUsage;
  cpuUsage?: CPUUsage;
  eventLoopDelay?: number;
  gcEvents?: GCEventData[];
  processUptime: number;
  openHandles?: number;
  openConnections?: number;
}

export interface MemoryUsage {
  rss: number;
  heapTotal: number;
  heapUsed: number;
  external: number;
  arrayBuffers: number;
}

export interface HeapUsage {
  totalHeapSize: number;
  usedHeapSize: number;
  heapSizeLimit: number;
  mallocedMemory?: number;
  peakMallocedMemory?: number;
}

export interface CPUUsage {
  user: number;
  system: number;
  percent: number;
}

export interface GCEventData {
  type: string;
  duration: number;
  timestamp: number;
}

export interface DatabaseOperationData {
  id: string;
  type: "query" | "command" | "transaction";
  system: "mysql" | "postgres" | "mongodb" | "redis" | "sqlite" | "mssql" | "oracle" | "cassandra" | "dynamodb" | "other";
  operation: string;
  query?: string;
  parameters?: unknown[];
  executionTime: number;
  rowsReturned?: number;
  connectionPool?: string;
  error?: string;
  retryCount: number;
  timestamp: number;
  transactionId: string;
}

export interface ExternalCallData {
  id: string;
  type: "fetch" | "axios" | "undici" | "got" | "http" | "https" | "grpc" | "soap" | "graphql" | "other";
  url: string;
  method: string;
  headers?: Record<string, string>;
  payloadSize?: number;
  responseStatus?: number;
  latency: number;
  retries: number;
  timeout?: number;
  error?: string;
  timestamp: number;
  transactionId: string;
}

export interface SecurityInfo {
  maskedFields: string[];
  threats: SecurityThreat[];
}

export interface SecurityThreat {
  type:
    | "sql_injection"
    | "xss"
    | "csrf"
    | "command_injection"
    | "path_traversal"
    | "xxe"
    | "prototype_pollution"
    | "brute_force"
    | "auth_abuse"
    | "suspicious_input"
    | "ssrf"
    | "ldap_injection"
    | "custom";
  confidence: number;
  details: string;
  timestamp: number;
  source?: string;
}

export interface ErrorEventData {
  id: string;
  type:
    | "unhandled_exception"
    | "unhandled_rejection"
    | "framework"
    | "database"
    | "external_api"
    | "validation"
    | "timeout"
    | "security"
    | "business"
    | "custom";
  message: string;
  stack?: string;
  code?: string;
  severity: "low" | "medium" | "high" | "critical";
  timestamp: number;
  context?: Record<string, unknown>;
  transactionId: string;
}

export interface TimelineEventData {
  id: string;
  name: string;
  category: string;
  startTime: number;
  endTime: number;
  duration: number;
  details?: Record<string, unknown>;
}

export interface PayloadInfo {
  raw?: unknown;
  text?: string;
  hash?: string;
  preview?: string;
  truncated: boolean;
  size: number;
  contentType?: string;
  classification?: string;
  containsSensitiveData?: boolean;
  threatScore?: number;
}

export interface PluginResult {
  pluginName: string;
  pluginType: string;
  action: string;
  success: boolean;
  durationMs: number;
  result?: Record<string, unknown>;
  error?: string;
}

export interface EnrichedTransaction extends RawTransaction {
  request: EnrichedRequestInfo;
  response?: EnrichedResponseInfo;
  client?: ClientInfo;
  geo?: GeoInfo;
  performance?: PerformanceInfo;
  security?: SecurityInfo;
  databaseOps: DatabaseOperationData[];
  externalCalls: ExternalCallData[];
  payload?: PayloadInfo;
  pluginResults: PluginResult[];
  aiMetadata?: Record<string, unknown>;
  storageMetadata?: Record<string, unknown>;
  notificationMetadata?: Record<string, unknown>;
}
