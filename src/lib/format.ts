/**
 * Taka price formatting. Lives outside data/products.ts (2026-12-24
 * perf round) so client components can format prices without pulling
 * the whole static catalog into the browser JS bundle.
 */
export const formatBDT = (n: number) => `৳${n.toLocaleString("en-US")}`;
