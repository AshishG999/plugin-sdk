/**
 * @agstack/plugin-sdk — Basic Plugin Example
 *
 * Demonstrates creating a custom plugin using BasePlugin.
 */

import {
  BasePlugin,
  type PluginMetadata,
  type IRuntimeContext,
  type PluginConfiguration,
} from "@agstack/plugin-sdk";

export interface CounterPluginOptions {
  initialCount?: number;
  label?: string;
}

export class CounterPlugin extends BasePlugin {
  readonly metadata: PluginMetadata = {
    name: "@example/counter",
    version: "1.0.0",
    description: "Example plugin that counts transactions",
    type: "custom",
    capabilities: ["count"],
    priority: 50,
    supportedRuntimeVersions: {
      pluginSdk: { min: "0.1.0" },
      runtime: { min: "0.2.0" },
    },
  };

  private count = 0;
  private label = "counter";

  async initialize(context: IRuntimeContext, config?: PluginConfiguration): Promise<void> {
    await super.initialize(context, config);
    const opts = (config?.options ?? {}) as CounterPluginOptions;
    this.count = opts.initialCount ?? 0;
    this.label = opts.label ?? "counter";
    this.logger.info(`[${this.label}] initialized with count=${this.count}`);
  }

  async start(): Promise<void> {
    await super.start();
    this.logger.info(`[${this.label}] started`);

    this.eventBus.subscribe("transaction.created", () => {
      this.count++;
    });
  }

  async shutdown(): Promise<void> {
    this.logger.info(`[${this.label}] final count: ${this.count}`);
    await super.shutdown();
  }

  getCount(): number {
    return this.count;
  }

  async reset(): Promise<void> {
    this.count = 0;
    this.logger.info(`[${this.label}] reset`);
  }
}
