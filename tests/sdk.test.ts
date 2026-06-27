import { describe, it, expect } from "vitest";
import {
  // Constants
  AGSTACK_SDK_VERSION,
  AGSTACK_MIN_RUNTIME_VERSION,
  PLUGIN_PRIORITY_HIGHEST,
  PLUGIN_PRIORITY_HIGH,
  PLUGIN_PRIORITY_NORMAL,
  PLUGIN_PRIORITY_LOW,
  PLUGIN_PRIORITY_LOWEST,
  EVENT_PRIORITY_CRITICAL,
  EVENT_PRIORITY_HIGH,
  EVENT_PRIORITY_NORMAL,
  EVENT_PRIORITY_LOW,
  // Errors
  ConfigurationError,
  PluginError,
  ValidationError,
  InitializationError,
  ShutdownError,
  DependencyError,
  CompatibilityError,
  TimeoutError,
  QueueError,
  // Version
  compareVersions,
  satisfiesVersion,
  checkPluginCompatibility,
  // Validation
  validatePluginMetadata,
  validatePluginConfiguration,
  validatePluginDependencies,
  isValidSemVer,
  isValidPluginName,
  validateAgainstSchema,
  // Utilities
  delay,
  withTimeout,
  createRetryPolicy,
  DisposableGroup,
  generateId,
  circularSafeStringify,
  truncate,
  maskField,
  // Base
  BasePlugin,
  BaseStoragePlugin,
  BaseAIPlugin,
  BaseNotificationPlugin,
  BaseSecurityPlugin,
  BasePayloadPlugin,
  BaseDatabaseObserver,
  BaseMetricsPlugin,
  BaseEnricherPlugin,
  // Config defaults
  DEFAULT_PAYLOAD_CONFIG,
  DEFAULT_STORAGE_CONFIG,
  DEFAULT_RUNTIME_CONFIG,
} from "../src/index";

// ─── Constants ──────────────────────────────────────────────────────────────
describe("constants", () => {
  it("AGSTACK_SDK_VERSION should be 0.1.0", () => {
    expect(AGSTACK_SDK_VERSION).toBe("0.1.0");
  });

  it("AGSTACK_MIN_RUNTIME_VERSION should be 0.2.0", () => {
    expect(AGSTACK_MIN_RUNTIME_VERSION).toBe("0.2.0");
  });

  it("PLUGIN_PRIORITY values should be in order", () => {
    expect(PLUGIN_PRIORITY_HIGHEST).toBeLessThan(PLUGIN_PRIORITY_HIGH);
    expect(PLUGIN_PRIORITY_HIGH).toBeLessThan(PLUGIN_PRIORITY_NORMAL);
    expect(PLUGIN_PRIORITY_NORMAL).toBeLessThan(PLUGIN_PRIORITY_LOW);
    expect(PLUGIN_PRIORITY_LOW).toBeLessThan(PLUGIN_PRIORITY_LOWEST);
  });

  it("EVENT_PRIORITY values should be in order", () => {
    expect(EVENT_PRIORITY_CRITICAL).toBeLessThan(EVENT_PRIORITY_HIGH);
    expect(EVENT_PRIORITY_HIGH).toBeLessThan(EVENT_PRIORITY_NORMAL);
    expect(EVENT_PRIORITY_NORMAL).toBeLessThan(EVENT_PRIORITY_LOW);
  });
});

// ─── Errors ─────────────────────────────────────────────────────────────────
describe("errors", () => {
  it("ConfigurationError should have correct code and suggestion", () => {
    const err = new ConfigurationError("bad config");
    expect(err).toBeInstanceOf(Error);
    expect(err.code).toBe("CONFIGURATION_ERROR");
    expect(err.message).toBe("bad config");
    expect(err.suggestion).toBeTruthy();
  });

  it("PluginError should prefix plugin name in message", () => {
    const err = new PluginError("my-plugin", "something failed");
    expect(err.message).toContain("[my-plugin]");
    expect(err.message).toContain("something failed");
    expect(err.pluginName).toBe("my-plugin");
    expect(err.code).toBe("PLUGIN_ERROR");
  });

  it("ValidationError should accept field", () => {
    const err = new ValidationError("invalid", "name");
    expect(err.field).toBe("name");
    expect(err.code).toBe("VALIDATION_ERROR");
  });

  it("InitializationError should prefix component in message", () => {
    const err = new InitializationError("Router", "port in use");
    expect(err.message).toContain("[Router]");
    expect(err.component).toBe("Router");
  });

  it("ShutdownError should have component", () => {
    const err = new ShutdownError("Server", "forced");
    expect(err.component).toBe("Server");
    expect(err.code).toBe("SHUTDOWN_ERROR");
  });

  it("DependencyError should format message", () => {
    const err = new DependencyError("lodash", "not found");
    expect(err.message).toContain('"lodash"');
    expect(err.dependency).toBe("lodash");
  });

  it("CompatibilityError should store component, expected, actual", () => {
    const err = new CompatibilityError("plugin-sdk", "1.0.0", "0.5.0");
    expect(err.component).toBe("plugin-sdk");
    expect(err.expected).toBe("1.0.0");
    expect(err.actual).toBe("0.5.0");
    expect(err.code).toBe("COMPATIBILITY_ERROR");
  });

  it("TimeoutError should have operation and timeoutMs", () => {
    const err = new TimeoutError("connect", 5000);
    expect(err.operation).toBe("connect");
    expect(err.timeoutMs).toBe(5000);
    expect(err.message).toContain("5000ms");
  });

  it("QueueError should have suggestion", () => {
    const err = new QueueError("queue full");
    expect(err.code).toBe("QUEUE_ERROR");
    expect(err.suggestion).toBeTruthy();
  });
});

// ─── Version Utilities ──────────────────────────────────────────────────────
describe("version", () => {
  describe("compareVersions", () => {
    it("should return 0 for equal versions", () => {
      expect(compareVersions("1.0.0", "1.0.0")).toBe(0);
    });

    it("should return 1 when first is greater", () => {
      expect(compareVersions("2.0.0", "1.0.0")).toBe(1);
      expect(compareVersions("1.1.0", "1.0.0")).toBe(1);
      expect(compareVersions("1.0.1", "1.0.0")).toBe(1);
    });

    it("should return -1 when first is lesser", () => {
      expect(compareVersions("0.9.0", "1.0.0")).toBe(-1);
      expect(compareVersions("1.0.0", "1.1.0")).toBe(-1);
      expect(compareVersions("1.0.0", "1.0.1")).toBe(-1);
    });

    it("should handle unequal length version parts", () => {
      expect(compareVersions("1.0", "1.0.0")).toBe(0);
    });
  });

  describe("satisfiesVersion", () => {
    it("should pass when within range", () => {
      expect(satisfiesVersion("1.5.0", { min: "1.0.0", max: "2.0.0" })).toBe(true);
    });

    it("should fail when below min", () => {
      expect(satisfiesVersion("0.9.0", { min: "1.0.0" })).toBe(false);
    });

    it("should fail when above max", () => {
      expect(satisfiesVersion("2.1.0", { max: "2.0.0" })).toBe(false);
    });

    it("should pass when equal to max (inclusive default)", () => {
      expect(satisfiesVersion("2.0.0", { max: "2.0.0" })).toBe(true);
    });

    it("should fail when equal to max but exclusive", () => {
      expect(satisfiesVersion("2.0.0", { max: "2.0.0", inclusive: false })).toBe(false);
    });

    it("should pass when no constraints", () => {
      expect(satisfiesVersion("1.0.0", {})).toBe(true);
    });
  });

  describe("checkPluginCompatibility", () => {
    it("should return compatible when version satisfies range", () => {
      const result = checkPluginCompatibility("1.0.0", {
        pluginSdk: { min: "0.5.0", max: "2.0.0" },
        runtime: {},
      });
      expect(result.compatible).toBe(true);
    });

    it("should return incompatible when outside range", () => {
      const result = checkPluginCompatibility("3.0.0", {
        pluginSdk: { min: "0.5.0", max: "2.0.0" },
        runtime: {},
      });
      expect(result.compatible).toBe(false);
      expect((result as { compatible: false; reason: string }).reason).toBeTruthy();
    });
  });
});

// ─── Validation ─────────────────────────────────────────────────────────────
describe("validation", () => {
  describe("validatePluginMetadata", () => {
    const validMeta = {
      name: "test-plugin",
      version: "1.0.0",
      description: "A test plugin",
      type: "storage" as const,
      capabilities: ["store"],
      priority: 50,
      supportedRuntimeVersions: { pluginSdk: {}, runtime: {} },
    };

    it("should return no errors for valid metadata", () => {
      expect(validatePluginMetadata(validMeta)).toHaveLength(0);
    });

    it("should return errors for missing fields", () => {
      const errors = validatePluginMetadata({} as any);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors).toContain("Plugin name is required");
      expect(errors).toContain("Plugin version is required");
      expect(errors).toContain("Plugin description is required");
      expect(errors).toContain("Plugin type is required");
      expect(errors).toContain("At least one capability is required");
    });

    it("should validate priority range", () => {
      expect(validatePluginMetadata({ ...validMeta, priority: -1 })).toContain(
        "Plugin priority must be between 0 and 100",
      );
      expect(validatePluginMetadata({ ...validMeta, priority: 101 })).toContain(
        "Plugin priority must be between 0 and 100",
      );
    });
  });

  describe("isValidSemVer", () => {
    it("should accept valid semver", () => {
      expect(isValidSemVer("1.0.0")).toBe(true);
      expect(isValidSemVer("0.0.1")).toBe(true);
      expect(isValidSemVer("2.5.10")).toBe(true);
    });

    it("should reject invalid semver", () => {
      expect(isValidSemVer("1.0")).toBe(false);
      expect(isValidSemVer("abc")).toBe(false);
    });
  });

  describe("isValidPluginName", () => {
    it("should accept scoped names", () => {
      expect(isValidPluginName("@agstack/logger")).toBe(true);
      expect(isValidPluginName("@org/my-plugin")).toBe(true);
    });

    it("should reject unscoped names", () => {
      expect(isValidPluginName("plugin")).toBe(false);
    });
  });

  describe("validatePluginDependencies", () => {
    const baseMeta = {
      name: "p", version: "1.0", description: "d", type: "core" as const,
      capabilities: ["x"], priority: 50,
      supportedRuntimeVersions: { pluginSdk: {}, runtime: {} },
    };

    it("should return no errors when all deps are available", () => {
      expect(validatePluginDependencies(
        { ...baseMeta, dependencies: ["@agstack/logger"] },
        ["@agstack/logger"],
      )).toHaveLength(0);
    });

    it("should report missing deps", () => {
      const errors = validatePluginDependencies(
        { ...baseMeta, dependencies: ["missing-dep"] },
        [],
      );
      expect(errors).toContain('Required dependency "missing-dep" is not available');
    });
  });

  describe("validatePluginConfiguration", () => {
    it("should validate required fields", () => {
      const result = validatePluginConfiguration(
        { enabled: true, priority: 50, options: { host: "localhost" } },
        { type: "object", properties: { host: { type: "string" } }, required: ["host"] },
      );
      expect(result.valid).toBe(true);
    });

    it("should report missing required fields", () => {
      const result = validatePluginConfiguration(
        { enabled: true, priority: 50, options: {} },
        { type: "object", properties: { host: { type: "string" } }, required: ["host"] },
      );
      expect(result.valid).toBe(false);
    });
  });
});

// ─── Utilities ──────────────────────────────────────────────────────────────
describe("utilities", () => {
  describe("delay", () => {
    it("should resolve after specified time", async () => {
      const start = Date.now();
      await delay(10);
      expect(Date.now() - start).toBeGreaterThanOrEqual(5);
    });
  });

  describe("withTimeout", () => {
    it("should resolve if promise completes in time", async () => {
      const result = await withTimeout(Promise.resolve("ok"), 100, "test");
      expect(result).toBe("ok");
    });

    it("should reject if promise exceeds timeout", async () => {
      await expect(withTimeout(delay(100), 10, "slow")).rejects.toThrow("timed out");
    });
  });

  describe("generateId", () => {
    it("should generate uuid without prefix", () => {
      const id = generateId();
      expect(id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
      );
    });

    it("should prefix id", () => {
      expect(generateId("tx")).toMatch(/^tx-/);
    });
  });

  describe("circularSafeStringify", () => {
    it("should stringify simple objects", () => {
      expect(circularSafeStringify({ a: 1 })).toBe('{"a":1}');
    });

    it("should handle circular references", () => {
      const obj: Record<string, unknown> = { a: 1 };
      obj.self = obj;
      const result = circularSafeStringify(obj);
      expect(result).toContain('"a":1');
      expect(result).not.toContain("self");
    });
  });

  describe("truncate", () => {
    it("should return full string if within limit", () => {
      expect(truncate("hello", 10)).toBe("hello");
    });

    it("should truncate and append ellipsis", () => {
      expect(truncate("hello world", 8)).toBe("hello...");
    });
  });

  describe("maskField", () => {
    it("should mask short values entirely", () => {
      expect(maskField("abc")).toBe("****");
    });

    it("should mask medium values preserving first and last", () => {
      const masked = maskField("abcdefgh");
      expect(masked).toHaveLength(5);
      expect(masked[0]).toBe("a");
      expect(masked[masked.length - 1]).toBe("h");
    });

    it("should preserve first two and last two for longer values", () => {
      expect(maskField("abcdefghij")).toBe("ab****ij");
    });
  });

  describe("DisposableGroup", () => {
    it("should dispose all in reverse order", async () => {
      const order: number[] = [];
      const group = new DisposableGroup();
      group.add({ dispose: async () => { order.push(1); } });
      group.add({ dispose: async () => { order.push(2); } });

      await group.disposeAll();
      expect(order).toEqual([2, 1]);
    });

    it("should throw aggregated errors", async () => {
      const group = new DisposableGroup();
      group.add({ dispose: async () => { throw new Error("fail1"); } });
      group.add({ dispose: async () => { throw new Error("fail2"); } });

      await expect(group.disposeAll()).rejects.toThrow("fail1");
    });
  });

  describe("createRetryPolicy", () => {
    it("should succeed on first attempt", async () => {
      const policy = createRetryPolicy({ maxRetries: 3 });
      expect(await policy.execute(async () => "ok")).toBe("ok");
    });

    it("should retry on failure and eventually throw", async () => {
      const policy = createRetryPolicy({ maxRetries: 2, baseDelayMs: 1 });
      let calls = 0;
      await expect(
        policy.execute(async () => { calls++; throw new Error("fail"); }),
      ).rejects.toThrow("fail");
      expect(calls).toBe(3);
    });

    it("should succeed after retries", async () => {
      const policy = createRetryPolicy({ maxRetries: 3, baseDelayMs: 1 });
      let calls = 0;
      const result = await policy.execute(async () => {
        calls++;
        if (calls < 3) throw new Error("not yet");
        return "recovered";
      });
      expect(result).toBe("recovered");
      expect(calls).toBe(3);
    });

    it("getDelay should produce increasing delays with jitter", () => {
      const policy = createRetryPolicy({ baseDelayMs: 100, jitter: true });
      const d1 = policy.getDelay(0);
      const d2 = policy.getDelay(1);
      const d3 = policy.getDelay(2);
      expect(d1).toBeGreaterThanOrEqual(100);
      expect(d3).toBeGreaterThan(d2);
    });
  });
});

// ─── BasePlugin ─────────────────────────────────────────────────────────────
describe("BasePlugin", () => {
  class TestPlugin extends BasePlugin {
    readonly metadata = {
      name: "test.plugin",
      version: "1.0.0",
      description: "Test plugin",
      type: "core" as const,
      capabilities: ["test"],
      priority: 50,
      supportedRuntimeVersions: { pluginSdk: { min: "0.1.0" }, runtime: { min: "0.1.0" } },
    };
  }

  const createMockContext = () => ({
    eventBus: { publish: () => {} },
    logger: { debug: () => {}, info: () => {}, warn: () => {}, error: () => {} },
    lifecycle: { onBeforeShutdown: () => {}, state: "running" },
    health: { check: async () => ({}), getStatus: () => "healthy", onHealthChange: () => {} },
    runtimeVersion: "0.2.0",
    sdkVersion: "0.1.0",
    nodeVersion: process.version,
    platform: process.platform,
    startedAt: Date.now(),
    getPluginConfiguration: () => undefined,
    getCapabilities: () => [],
  });

  it("should initialize and transition through states", async () => {
    const plugin = new TestPlugin();
    expect(plugin.state).toBe("created");

    await plugin.initialize(createMockContext());
    expect(plugin.state).toBe("initialized");
  });

  it("should transition through lifecycle", async () => {
    const plugin = new TestPlugin();
    await plugin.initialize(createMockContext());

    await plugin.start();
    expect(plugin.state).toBe("running");

    await plugin.pause();
    expect(plugin.state).toBe("paused");

    await plugin.resume();
    expect(plugin.state).toBe("running");

    await plugin.shutdown();
    expect(plugin.state).toBe("stopped");
  });

  it("should return health status", async () => {
    const plugin = new TestPlugin();
    const health = await plugin.health();
    expect(health.status).toBe("starting");
    expect(health.pluginName).toBe("test.plugin");
  });

  it("should reject on invalid metadata", async () => {
    class BadPlugin extends BasePlugin {
      readonly metadata = null as any;
    }
    const plugin = new BadPlugin();
    await expect(plugin.initialize(createMockContext())).rejects.toThrow();
  });

  it("should validate (default: check capabilities)", async () => {
    const plugin = new TestPlugin();
    await plugin.initialize(createMockContext());
    expect(await plugin.validate()).toBe(true);
  });

  it("should dispose and clear state", async () => {
    const plugin = new TestPlugin();
    await plugin.initialize(createMockContext());
    await plugin.start();
    await plugin.dispose();
    expect(plugin.state).toBe("stopped");
  });

  it("should have empty errors after dispose", async () => {
    const plugin = new TestPlugin();
    await plugin.initialize(createMockContext());
    await plugin.dispose();
  });
});

// ─── Base Subclasses ────────────────────────────────────────────────────────
describe("base subclasses", () => {
  it("BaseStoragePlugin should extend BasePlugin", () => {
    expect(BaseStoragePlugin.prototype).toBeInstanceOf(BasePlugin);
  });

  it("BaseAIPlugin should extend BasePlugin", () => {
    expect(BaseAIPlugin.prototype).toBeInstanceOf(BasePlugin);
  });

  it("BaseNotificationPlugin should extend BasePlugin", () => {
    expect(BaseNotificationPlugin.prototype).toBeInstanceOf(BasePlugin);
  });

  it("BaseSecurityPlugin should extend BasePlugin", () => {
    expect(BaseSecurityPlugin.prototype).toBeInstanceOf(BasePlugin);
  });

  it("BasePayloadPlugin should extend BasePlugin", () => {
    expect(BasePayloadPlugin.prototype).toBeInstanceOf(BasePlugin);
  });

  it("BaseDatabaseObserver should extend BasePlugin", () => {
    expect(BaseDatabaseObserver.prototype).toBeInstanceOf(BasePlugin);
  });

  it("BaseMetricsPlugin should extend BasePlugin", () => {
    expect(BaseMetricsPlugin.prototype).toBeInstanceOf(BasePlugin);
  });

  it("BaseEnricherPlugin should extend BasePlugin", () => {
    expect(BaseEnricherPlugin.prototype).toBeInstanceOf(BasePlugin);
  });
});

// ─── Configuration Defaults ─────────────────────────────────────────────────
describe("configuration defaults", () => {
  it("DEFAULT_PAYLOAD_CONFIG should have sensible defaults", () => {
    expect(DEFAULT_PAYLOAD_CONFIG.maxBodySize).toBe(102_400);
    expect(DEFAULT_PAYLOAD_CONFIG.previewSize).toBe(1024);
    expect(DEFAULT_PAYLOAD_CONFIG.enableHashing).toBe(true);
    expect(DEFAULT_PAYLOAD_CONFIG.maskFields).toContain("password");
    expect(DEFAULT_PAYLOAD_CONFIG.maskFields).toContain("credit_card");
  });

  it("DEFAULT_STORAGE_CONFIG should have sensible defaults", () => {
    expect(DEFAULT_STORAGE_CONFIG.retryCount).toBe(3);
    expect(DEFAULT_STORAGE_CONFIG.batchSize).toBe(100);
    expect(DEFAULT_STORAGE_CONFIG.flushIntervalMs).toBe(5000);
  });

  it("DEFAULT_RUNTIME_CONFIG should have sensible defaults", () => {
    expect(DEFAULT_RUNTIME_CONFIG.queueMaxSize).toBe(10_000);
    expect(DEFAULT_RUNTIME_CONFIG.workerConcurrency).toBe(4);
    expect(DEFAULT_RUNTIME_CONFIG.shutdownTimeoutMs).toBe(30_000);
  });
});

// ─── validateAgainstSchema ──────────────────────────────────────────────────
describe("validateAgainstSchema", () => {
  it("should pass for valid data", () => {
    const errors = validateAgainstSchema(
      { name: "test", count: 42 },
      { name: { type: "string", required: true }, count: { type: "number" } },
    );
    expect(errors).toHaveLength(0);
  });

  it("should report missing required fields", () => {
    const errors = validateAgainstSchema(
      { count: 42 },
      { name: { type: "string", required: true } },
    );
    expect(errors).toContain('Field "name" is required');
  });

  it("should report type mismatches", () => {
    const errors = validateAgainstSchema(
      { name: 123 },
      { name: { type: "string" } },
    );
    expect(errors).toContain('Field "name" must be a string');
  });
});
