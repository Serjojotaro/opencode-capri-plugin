export type GlitchLevel = "off" | "subtle";

export type CapriSettings = {
  bootSplash: boolean;
  glitchLevel: GlitchLevel;
  reducedMotion: boolean;
};

export const DEFAULT_SETTINGS: CapriSettings = {
  bootSplash: true,
  glitchLevel: "subtle",
  reducedMotion: false,
};

export type BootState = {
  active: boolean;
  seen: boolean;
};

export const INITIAL_BOOT_STATE: BootState = {
  active: false,
  seen: false,
};

export function normalizeSettings(value: Partial<CapriSettings> | undefined): CapriSettings {
  return {
    bootSplash:
      typeof value?.bootSplash === "boolean" ? value.bootSplash : DEFAULT_SETTINGS.bootSplash,
    glitchLevel: value?.glitchLevel === "off" ? "off" : DEFAULT_SETTINGS.glitchLevel,
    reducedMotion:
      typeof value?.reducedMotion === "boolean"
        ? value.reducedMotion
        : DEFAULT_SETTINGS.reducedMotion,
  };
}

export function effectsEnabled(settings: CapriSettings): boolean {
  return settings.glitchLevel === "subtle" && !settings.reducedMotion;
}
