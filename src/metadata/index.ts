import type { SemVer, VersionConstraint } from "../version";

export type PluginType =
  | "core"
  | "storage"
  | "ai"
  | "notification"
  | "framework"
  | "security"
  | "payload"
  | "database"
  | "metrics"
  | "cloud"
  | "tracing"
  | "analytics"
  | "enricher"
  | "custom";

export interface PluginMetadata {
  name: string;
  version: SemVer;
  description: string;
  type: PluginType;
  author?: string;
  license?: string;
  homepage?: string;
  repository?: string;
  capabilities: string[];
  supportedRuntimeVersions: VersionConstraint;
  priority: number;
  dependencies?: string[];
  optionalDependencies?: string[];
}
