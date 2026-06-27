export { AGSTACK_SDK_VERSION, AGSTACK_MIN_RUNTIME_VERSION } from "./constants";
export {
  PLUGIN_PRIORITY_HIGHEST,
  PLUGIN_PRIORITY_HIGH,
  PLUGIN_PRIORITY_NORMAL,
  PLUGIN_PRIORITY_LOW,
  PLUGIN_PRIORITY_LOWEST,
  DEFAULT_RETRY_COUNT,
  DEFAULT_TIMEOUT_MS,
  DEFAULT_QUEUE_MAX_SIZE,
  DEFAULT_HEALTH_INTERVAL_MS,
  EVENT_PRIORITY_CRITICAL,
  EVENT_PRIORITY_HIGH,
  EVENT_PRIORITY_NORMAL,
  EVENT_PRIORITY_LOW,
  HOOK_PRIORITY_FIRST,
  HOOK_PRIORITY_EARLY,
  HOOK_PRIORITY_NORMAL,
  HOOK_PRIORITY_LATE,
  HOOK_PRIORITY_LAST,
} from "./constants";

export {
  ConfigurationError,
  PluginError,
  ValidationError,
  InitializationError,
  ShutdownError,
  DependencyError,
  CompatibilityError,
  TimeoutError,
  QueueError,
} from "./errors";
export type { SDKError } from "./errors";

export type {
  SemVer,
  VersionRange,
  VersionCompatibility,
  CompatibilityResult,
  VersionConstraint,
} from "./version";
export { compareVersions, satisfiesVersion, checkPluginCompatibility } from "./version";

export type {
  PluginType,
  PluginMetadata,
} from "./metadata";

export type {
  RuntimeEventType,
  EventPriority,
  EventMetadata,
  EventPayloadMap,
  BusEvent,
  RuntimeStartedPayload,
  RuntimeShutdownPayload,
  TransactionCreatedPayload,
  TransactionCompletedPayload,
  TransactionEnrichedPayload,
  QueueBackpressurePayload,
  PluginEventPayload,
  StorageEventPayload,
  AIEventPayload,
  NotificationEventPayload,
  SecurityThreatPayload,
  EnrichmentEventPayload,
} from "./events";

export type {
  HookPoint,
  HookPriority,
  HookContext,
  HookCancellation,
  HookResult,
  BeforeTransactionInput,
  AfterTransactionInput,
  BeforeStorageInput,
  BeforeEnrichmentInput,
  OnErrorInput,
  HookPayloadMap,
} from "./hooks";

export type {
  IRuntimeContext,
  IEventBus,
  ILogger,
  ILifecycle,
  EventHandler,
} from "./context";

export type {
  PluginConfiguration,
  RuntimeConfiguration,
  StorageConfiguration,
  AIConfiguration,
  NotificationConfiguration,
  NotificationFilter,
  PayloadConfiguration,
  SecurityConfiguration,
  PluginConfigSchema,
  SchemaProperty,
  ConfigurationValidationResult,
  ConfigurationValidationError,
  ConfigurationSchema,
} from "./configuration";
export {
  DEFAULT_PAYLOAD_CONFIG,
  DEFAULT_STORAGE_CONFIG,
  DEFAULT_RUNTIME_CONFIG,
} from "./configuration";

export type {
  HealthStatus,
  HealthCheckResult,
  HealthMetrics,
  HealthError,
  HealthWarning,
  HealthReporter,
} from "./health";

export type {
  TransactionStatus,
  HttpMethod,
  RawRequestInfo,
  RawResponseInfo,
  RawTransaction,
  EnrichedRequestInfo,
  EnrichedResponseInfo,
  ClientInfo,
  GeoInfo,
  PerformanceInfo,
  MemoryUsage,
  HeapUsage,
  CPUUsage,
  GCEventData,
  DatabaseOperationData,
  ExternalCallData,
  SecurityInfo,
  SecurityThreat,
  ErrorEventData,
  TimelineEventData,
  PayloadInfo,
  PluginResult,
  EnrichedTransaction,
} from "./contracts";

export type {
  IPlugin,
  PluginState,
  IStoragePlugin,
  IAIPlugin,
  INotificationPlugin,
  NotificationPayload,
  IFrameworkAdapter,
  ISecurityPlugin,
  SecurityAnalysisResult,
  SecurityThreatResult,
  IPayloadPlugin,
  IDatabaseObserver,
  IMetricsPlugin,
  ICloudPlugin,
  ITracingPlugin,
  IAnalyticsPlugin,
  IEnricherPlugin,
} from "./interfaces";

export {
  BasePlugin,
  BaseStoragePlugin,
  BaseAIPlugin,
  BaseNotificationPlugin,
  BaseSecurityPlugin,
  BasePayloadPlugin,
  BaseDatabaseObserver,
  BaseMetricsPlugin,
  BaseEnricherPlugin,
} from "./base";

export {
  validatePluginMetadata,
  validatePluginConfiguration,
  validateVersionCompatibility,
  validatePluginDependencies,
  isValidSemVer,
  isValidPluginName,
  validateAgainstSchema,
} from "./validation";

export {
  delay,
  withTimeout,
  createRetryPolicy,
  DisposableGroup,
  generateId,
  circularSafeStringify,
  truncate,
  maskField,
} from "./utilities";
export type { RetryPolicy, Disposable } from "./utilities";
