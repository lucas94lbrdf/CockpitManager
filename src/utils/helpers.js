// ════════════════════════════════════════════════════════════
//  F1 COCKPIT MANAGER v4 — HELPER FUNCTIONS
// ════════════════════════════════════════════════════════════

/** Random float in range [a, b) */
export const R = (a, b) => Math.random() * (b - a) + a;

/** Random integer in range [a, b] (inclusive) */
export const RI = (a, b) => Math.floor(R(a, b + 1));

/** Clamp value between lo and hi */
export const CL = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Pick a random element from array */
export const PK = (a) => a[Math.floor(Math.random() * a.length)];

/** Deep clone via JSON (no functions/undefined) */
export const J = (o) => JSON.parse(JSON.stringify(o));
