/**
 * @agstack/plugin-sdk — Direct Interface Implementation Example
 *
 * Demonstrates implementing IPlugin directly without BasePlugin.
 */

import type {
  IPlugin,
  PluginMetadata,
  PluginState,
  IRuntimeContext,
  PluginConfiguration,
  HealthCheckResult,
} from "@agstack/plugin-sdk";

export class MinimalPlugin implements IPlugin {
  readonly metadata: PluginMetadata = {
    name: "@example/minimal",
    version: "1.0.0",
    description: "A minimal plugin without base class",
    type: "custom",
    capabilities: ["minimal"],
    priority: 100,
    supportedRuntimeVersions: {
      pluginSdk: { min: "0.1.0" },
      runtime: { min: "0.2.0" },
    },
  };

  state: PluginState = "created";
  private context!: IRuntimeContext;

  async initialize(context: IRuntimeContext, config?: PluginConfiguration): Promise<void> {
    this.state = "initializing";
    this.context = context;
    this.state = "initialized";
  }

  async validate(): Promise<boolean> {
    return this.metadata.capabilities.length > 0;
  }

  async health(): Promise<HealthCheckResult> {
    return {
      status: this.state === "running" ? "healthy" : "starting",
      pluginName: this.metadata.name,
      pluginVersion: this.metadata.version,
      timestamp: Date.now(),
      durationMs: 0,
    };
  }

  async start(): Promise<void> {
    this.state = "running";
  }

  async pause(): Promise<void> {
    this.state = "paused";
  }

  async resume(): Promise<void> {
    this.state = "running";
  }

  async shutdown(): Promise<void> {
    this.state = "stopped";
  }

  async dispose(): Promise<void> {
    this.state = "stopped";
  }
}
