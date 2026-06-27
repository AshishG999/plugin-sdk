import type { BusEvent, RuntimeEventType, EventPayloadMap } from "../events";
import type { HealthReporter } from "../health";
import type { PluginConfiguration } from "../configuration";

export type EventHandler<T extends RuntimeEventType = RuntimeEventType> = (
  event: BusEvent<T>,
) => void | Promise<void>;

export interface IEventBus {
  subscribe<T extends RuntimeEventType>(
    type: T,
    handler: EventHandler<T>,
    options?: { sync?: boolean; priority?: number; filter?: (event: BusEvent) => boolean },
  ): void;

  unsubscribe<T extends RuntimeEventType>(type: T, handler: EventHandler<T>): void;

  publish<T extends RuntimeEventType>(
    type: T,
    payload: EventPayloadMap[T],
    options?: { source?: string; priority?: number; correlationId?: string },
  ): void;

  getDeadLetterEvents(): BusEvent[];
}

export interface ILogger {
  debug(msg: string, ...args: unknown[]): void;
  info(msg: string, ...args: unknown[]): void;
  warn(msg: string, ...args: unknown[]): void;
  error(msg: string, ...args: unknown[]): void;
}

export interface ILifecycle {
  onBeforeShutdown(handler: () => Promise<void>): void;
  readonly state: string;
}

export interface IRuntimeContext {
  readonly eventBus: IEventBus;
  readonly logger: ILogger;
  readonly lifecycle: ILifecycle;
  readonly health: HealthReporter;
  readonly runtimeVersion: string;
  readonly sdkVersion: string;
  readonly nodeVersion: string;
  readonly platform: string;
  readonly startedAt: number;

  getPluginConfiguration(pluginName: string): PluginConfiguration | undefined;
  getCapabilities(): string[];
}
