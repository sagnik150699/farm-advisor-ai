// Stand-in for the `cloudflare:workers` runtime module under Vitest: no
// bindings, so the guard store reports "no database" and tests run unguarded.
export const env: Record<string, unknown> = {};
