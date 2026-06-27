export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function withTimeout<T>(promise: Promise<T>, ms: number, operation: string): Promise<T> {
  const timeout = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error(`Operation "${operation}" timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]);
}

export function createRetryPolicy(options?: {
  maxRetries?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  jitter?: boolean;
}): RetryPolicy {
  const maxRetries = options?.maxRetries ?? 3;
  const baseDelayMs = options?.baseDelayMs ?? 100;
  const maxDelayMs = options?.maxDelayMs ?? 10_000;
  const jitter = options?.jitter ?? true;

  return {
    maxRetries,
    baseDelayMs,
    maxDelayMs,
    jitter,
    getDelay(attempt: number): number {
      const delay = Math.min(baseDelayMs * Math.pow(2, attempt), maxDelayMs);
      return jitter ? delay + Math.random() * delay * 0.5 : delay;
    },
    async execute<T>(fn: () => Promise<T>): Promise<T> {
      let lastError: Error | undefined;
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
          return await fn();
        } catch (err) {
          lastError = err instanceof Error ? err : new Error(String(err));
          if (attempt < maxRetries) {
            await delay(this.getDelay(attempt));
          }
        }
      }
      throw lastError!;
    },
  };
}

export interface RetryPolicy {
  maxRetries: number;
  baseDelayMs: number;
  maxDelayMs: number;
  jitter: boolean;
  getDelay(attempt: number): number;
  execute<T>(fn: () => Promise<T>): Promise<T>;
}

export interface Disposable {
  dispose(): Promise<void>;
}

export class DisposableGroup {
  private disposables: Disposable[] = [];

  add(disposable: Disposable): void {
    this.disposables.push(disposable);
  }

  async disposeAll(): Promise<void> {
    const errors: Error[] = [];
    for (const d of [...this.disposables].reverse()) {
      try {
        await d.dispose();
      } catch (err) {
        if (err instanceof Error) errors.push(err);
      }
    }
    this.disposables = [];
    if (errors.length > 0) {
      throw new Error(`Disposal errors: ${errors.map((e) => e.message).join("; ")}`);
    }
  }
}

export function generateId(prefix?: string): string {
  const uuid = crypto.randomUUID();
  return prefix ? `${prefix}-${uuid}` : uuid;
}

export function circularSafeStringify(value: unknown): string {
  const seen = new WeakSet<object>();
  return JSON.stringify(value, (_key, val) => {
    if (typeof val === "object" && val !== null) {
      if (seen.has(val)) return undefined;
      seen.add(val);
    }
    return val;
  });
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + "...";
}

export function maskField(value: string): string {
  if (value.length <= 4) return "****";
  if (value.length <= 8) return value[0] + "***" + value[value.length - 1];
  return value.slice(0, 2) + "****" + value.slice(-2);
}
