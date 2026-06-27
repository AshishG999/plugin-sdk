# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-06-27

### Added

- **Plugin interfaces**: 13 typed plugin interfaces — `IPlugin`, `IStoragePlugin`, `IAIPlugin`, `INotificationPlugin`, `IFrameworkAdapter`, `ISecurityPlugin`, `IPayloadPlugin`, `IDatabaseObserver`, `IMetricsPlugin`, `ICloudPlugin`, `ITracingPlugin`, `IAnalyticsPlugin`, `IEnricherPlugin`
- **Base classes**: 9 abstract base classes with lifecycle management — `BasePlugin`, `BaseStoragePlugin`, `BaseAIPlugin`, `BaseNotificationPlugin`, `BaseSecurityPlugin`, `BasePayloadPlugin`, `BaseDatabaseObserver`, `BaseMetricsPlugin`, `BaseEnricherPlugin`
- **Event system**: 38 typed runtime events with discriminated union `EventPayloadMap`
- **Hook system**: 15 hook points (`beforeTransaction`, `afterTransaction`, `beforeQueue`, `afterQueue`, `beforeEnrichment`, `afterEnrichment`, `beforeStorage`, `afterStorage`, `beforePlugin`, `afterPlugin`, `beforeAI`, `afterAI`, `beforeNotification`, `afterNotification`, `beforeShutdown`, `afterShutdown`, `onError`) with typed `HookPayloadMap`
- **Error classes**: 9 semantic error types — `ConfigurationError`, `PluginError`, `ValidationError`, `InitializationError`, `ShutdownError`, `DependencyError`, `CompatibilityError`, `TimeoutError`, `QueueError` — all with `code` and `suggestion` properties
- **Version compatibility**: `compareVersions`, `satisfiesVersion`, `checkPluginCompatibility` with `SemVer`, `VersionRange`, `VersionConstraint`, `VersionCompatibility`, `CompatibilityResult`
- **Validation**: `validatePluginMetadata`, `validatePluginConfiguration`, `validateVersionCompatibility`, `validatePluginDependencies`, `isValidSemVer`, `isValidPluginName`, `validateAgainstSchema`
- **Utilities**: `delay`, `withTimeout`, `createRetryPolicy` (exponential backoff with jitter), `DisposableGroup`, `generateId`, `circularSafeStringify`, `truncate`, `maskField`
- **Transaction data model**: `RawTransaction`, `EnrichedTransaction`, `RawRequestInfo`, `EnrichedRequestInfo`, `RawResponseInfo`, `EnrichedResponseInfo`, `ClientInfo`, `GeoInfo`, `PerformanceInfo`, `DatabaseOperationData`, `ExternalCallData`, `SecurityInfo`, `SecurityThreat`, `ErrorEventData`, `TimelineEventData`, `PayloadInfo`, `PluginResult`
- **Configuration contracts**: `PluginConfiguration`, `RuntimeConfiguration`, `StorageConfiguration`, `AIConfiguration`, `NotificationConfiguration`, `PayloadConfiguration`, `SecurityConfiguration`, `PluginConfigSchema`, `ConfigurationSchema`
- **Configuration defaults**: `DEFAULT_PAYLOAD_CONFIG`, `DEFAULT_STORAGE_CONFIG`, `DEFAULT_RUNTIME_CONFIG`
- **Runtime context**: `IRuntimeContext` with `eventBus`, `logger`, `lifecycle`, `health`, version information, and capability introspection
- **Constants**: `AGSTACK_SDK_VERSION`, `AGSTACK_MIN_RUNTIME_VERSION`, `PLUGIN_PRIORITY_*`, `EVENT_PRIORITY_*`, `HOOK_PRIORITY_*`, `DEFAULT_RETRY_COUNT`, `DEFAULT_TIMEOUT_MS`, `DEFAULT_QUEUE_MAX_SIZE`, `DEFAULT_HEALTH_INTERVAL_MS`
- **Health types**: `HealthStatus`, `HealthCheckResult`, `HealthMetrics`, `HealthError`, `HealthWarning`, `HealthReporter`
- **Metadata types**: `PluginType` (14 plugin type variants), `PluginMetadata`
- **Zero runtime dependencies**: Only imports from `node:crypto` for `generateId`
- **Full test suite**: 75 unit tests covering errors, versioning, validation, utilities, base plugin lifecycle, configuration defaults, and public API surface
- **Build output**: CJS (17 KB), ESM (15 KB), DTS (35 KB) via tsup
