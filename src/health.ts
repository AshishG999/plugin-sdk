export type HealthStatus = "healthy" | "degraded" | "unavailable" | "starting" | "stopping" | "unknown";

export interface HealthCheckResult {
  status: HealthStatus;
  pluginName: string;
  pluginVersion: string;
  timestamp: number;
  durationMs: number;
  message?: string;
  metrics?: HealthMetrics;
  errors?: HealthError[];
  warnings?: HealthWarning[];
}

export interface HealthMetrics {
  uptimeMs: number;
  memoryUsageMb?: number;
  transactionsProcessed?: number;
  queueSize?: number;
  errorRate?: number;
  avgLatencyMs?: number;
}

export interface HealthError {
  code: string;
  message: string;
  timestamp: number;
  recovered?: boolean;
}

export interface HealthWarning {
  code: string;
  message: string;
  timestamp: number;
}

export interface HealthReporter {
  check(): Promise<HealthCheckResult>;
  getStatus(): HealthStatus;
  onHealthChange(callback: (status: HealthStatus) => void): void;
}
