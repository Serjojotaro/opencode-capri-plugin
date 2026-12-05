import assert from "node:assert/strict";
import test from "node:test";
import { effectsEnabled, normalizeSettings } from "../src/config.ts";
import { createGlitchPolicy, mayGlitch } from "../src/effects.ts";

test("normalizes missing and invalid settings", () => {
  assert.deepEqual(normalizeSettings(undefined), {
    bootSplash: true,
    glitchLevel: "subtle",
    reducedMotion: false,
  });

  assert.deepEqual(
    normalizeSettings({
      bootSplash: false,
      glitchLevel: "loud" as never,
      reducedMotion: true,
    }),
    {
      bootSplash: false,
      glitchLevel: "subtle",
      reducedMotion: true,
    },
  );
});

test("reduced motion and off mode disable effects", () => {
  assert.equal(
    effectsEnabled({ bootSplash: true, glitchLevel: "off", reducedMotion: false }),
    false,
  );
  assert.equal(
    effectsEnabled({ bootSplash: true, glitchLevel: "subtle", reducedMotion: true }),
    false,
  );
});

test("glitch policy coalesces bursts and enforces the minute budget", () => {
  const policy = createGlitchPolicy();
  const settings = { bootSplash: true, glitchLevel: "subtle", reducedMotion: false } as const;

  assert.equal(mayGlitch(settings, policy, 1_000), true);
  assert.equal(mayGlitch(settings, policy, 5_000), false);
  assert.equal(mayGlitch(settings, policy, 9_000), true);
  assert.equal(mayGlitch(settings, policy, 17_000), true);
  assert.equal(mayGlitch(settings, policy, 25_000), false);
  assert.equal(mayGlitch(settings, policy, 70_000), true);
});
