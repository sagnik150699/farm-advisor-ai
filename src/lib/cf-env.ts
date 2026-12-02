import { env } from 'cloudflare:workers';

/**
 * The slice of the D1 API the guard store uses. Declared structurally so the
 * store can be unit-tested against a fake without the Workers runtime types.
 */
export interface SqlStatement {
  bind(...values: unknown[]): SqlStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}

export interface SqlDatabase {
  prepare(query: string): SqlStatement;
  batch(statements: SqlStatement[]): Promise<unknown[]>;
}

/** True only in the deployed Worker build. Local dev and tests are not production. */
export const isProduction = process.env.NODE_ENV === 'production';

/** Reads a text variable or secret bound to the Worker (falls back to process.env locally). */
export function readEnv(name: string): string | undefined {
  const bound = (env as unknown as Record<string, unknown>)[name];
  if (typeof bound === 'string' && bound.length > 0) return bound;
  const fromProcess = typeof process !== 'undefined' ? process.env?.[name] : undefined;
  return fromProcess && fromProcess.length > 0 ? fromProcess : undefined;
}

/** The shared D1 database that holds the monthly AI budget, daily quotas and lookup cache. */
export function getDb(): SqlDatabase | undefined {
  const db = (env as unknown as { DB?: SqlDatabase }).DB;
  return db ?? undefined;
}
