import { effectsEnabled, type CapriSettings } from "./config.ts";

const MIN_BURST_INTERVAL_MS = 8_000;
const BURST_WINDOW_MS = 60_000;
const MAX_BURSTS_PER_WINDOW = 3;

export type GlitchPolicy = {
  allow: (now: number) => boolean;
};

export function createGlitchPolicy(): GlitchPolicy {
  let lastBurst = Number.NEGATIVE_INFINITY;
  let recentBursts: number[] = [];

  return {
    allow(now) {
      recentBursts = recentBursts.filter((time) => now - time < BURST_WINDOW_MS);

      if (now - lastBurst < MIN_BURST_INTERVAL_MS) return false;
      if (recentBursts.length >= MAX_BURSTS_PER_WINDOW) return false;

      lastBurst = now;
      recentBursts.push(now);
      return true;
    },
  };
}

export function mayGlitch(settings: CapriSettings, policy: GlitchPolicy, now = Date.now()): boolean {
  return effectsEnabled(settings) && policy.allow(now);
}
