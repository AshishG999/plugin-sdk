/**
 * @agstack/plugin-sdk — Storage Plugin Example
 *
 * Demonstrates a custom storage plugin using BaseStoragePlugin.
 */

import {
  BaseStoragePlugin,
  type PluginMetadata,
  type RawTransaction,
} from "@agstack/plugin-sdk";

interface DatabaseConfig {
  url: string;
  table?: string;
}

export class PostgresStoragePlugin extends BaseStoragePlugin {
  readonly metadata: PluginMetadata = {
    name: "@example/pg-storage",
    version: "1.0.0",
    description: "PostgreSQL storage plugin for AGStack transactions",
    type: "storage",
    capabilities: ["store", "flush"],
    priority: 60,
    supportedRuntimeVersions: {
      pluginSdk: { min: "0.1.0" },
      runtime: { min: "0.2.0" },
    },
  };

  private buffer: RawTransaction[] = [];
  private dbUrl = "";
  private tableName = "transactions";

  async save(transaction: unknown): Promise<void> {
    this.buffer.push(transaction as RawTransaction);
  }

  async saveBatch(transactions: unknown[]): Promise<void> {
    for (const tx of transactions) {
      this.buffer.push(tx as RawTransaction);
    }
    if (this.buffer.length >= 100) {
      await this.flush();
    }
  }

  async flush(): Promise<void> {
    if (this.buffer.length === 0) return;
    const batch = this.buffer.splice(0);
    try {
      await this.persistBatch(batch);
      this.logger.info(`Flushed ${batch.length} transactions`);
    } catch (err) {
      this.recordError(err instanceof Error ? err : new Error(String(err)));
      this.buffer.push(...batch);
    }
  }

  private async persistBatch(transactions: RawTransaction[]): Promise<void> {
    const dbConfig = this.config.options as DatabaseConfig;
    this.dbUrl = dbConfig.url;
    this.tableName = dbConfig.table ?? "transactions";
    // Insert into PostgreSQL:
    // await sql`INSERT INTO ${this.tableName} ...`
  }
}
