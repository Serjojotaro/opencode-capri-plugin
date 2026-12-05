/** @jsxImportSource @opentui/solid */
import { createSignal } from "solid-js";
import { Plugin } from "@opencode/plugin/tui";
import { BootSplash } from "./components/BootSplash.tsx";
import { CapriMark } from "./components/CapriMark.tsx";
import {
  DEFAULT_SETTINGS,
  INITIAL_BOOT_STATE,
  normalizeSettings,
} from "./config.ts";
import { createGlitchPolicy, mayGlitch } from "./effects.ts";

type SettingsAction = "status" | "boot" | "glitch" | "motion";

export default Plugin.define({
  id: "capri.tui",
  setup(context) {
    const [settings, updateSettings] = context.storage.store("capri.settings", {
      initial: DEFAULT_SETTINGS,
    });
    const [boot, setBoot] = context.storage.memory("capri.boot", {
      initial: INITIAL_BOOT_STATE,
    });
    const [glitchPulse, setGlitchPulse] = createSignal(false);
    const glitchPolicy = createGlitchPolicy();
    let glitchTimer: ReturnType<typeof setTimeout> | undefined;

    const currentSettings = () => normalizeSettings(settings);

    const triggerGlitch = () => {
      if (!mayGlitch(currentSettings(), glitchPolicy)) return;

      if (glitchTimer) clearTimeout(glitchTimer);
      setGlitchPulse(true);
      glitchTimer = setTimeout(() => {
        setGlitchPulse(false);
      }, 180);
    };

    const removeBoot = context.ui.slot({
      append: "app",
      render: () => (
        <BootSplash context={context} settings={settings} boot={boot} setBoot={setBoot} />
      ),
    });
    const removeMark = context.ui.slot({
      append: "home.footer.status",
      render: () => (
        <CapriMark context={context} settings={settings} glitch={glitchPulse} />
      ),
    });

    context.keymap.layer(() => ({
      mode: "global",
      priority: 100,
      commands: [
        {
          id: "capri.boot.accept",
          title: "Dismiss Capri boot",
          bind: "enter",
          enabled: () => boot.active,
          run: () => {
            setBoot((draft) => {
              draft.active = false;
            });
            return false;
          },
        },
        {
          id: "capri.boot.skip",
          title: "Skip Capri boot",
          bind: "escape",
          enabled: () => boot.active,
          run: () => {
            setBoot((draft) => {
              draft.active = false;
            });
            return false;
          },
        },
        {
          id: "capri.settings",
          title: "Capri status and settings",
          description: "Configure the Capri TUI companion",
          group: "Capri",
          bind: false,
          palette: true,
          slash: { name: "capri" },
          suggested: false,
          run: async () => {
            const active = currentSettings();
            const action = await context.ui.dialog.select<SettingsAction>({
              title: "CAPRI // PERSONA LINK",
              placeholder: "Select a setting",
              current: "status",
              options: [
                {
                  title: "Status",
                  value: "status",
                  description: `boot ${active.bootSplash ? "on" : "off"} · glitch ${active.glitchLevel} · reduced motion ${active.reducedMotion ? "on" : "off"}`,
                  category: "Capri",
                },
                {
                  title: `Boot splash: ${active.bootSplash ? "on" : "off"}`,
                  value: "boot",
                  description: "Show the Capri eye sequence once when a TUI launches",
                  category: "Settings",
                },
                {
                  title: `Glitch: ${active.glitchLevel}`,
                  value: "glitch",
                  description: "Toggle subtle decorative glitches on and off",
                  category: "Settings",
                },
                {
                  title: `Reduced motion: ${active.reducedMotion ? "on" : "off"}`,
                  value: "motion",
                  description: "Disable glitches and shorten the boot sequence",
                  category: "Settings",
                },
              ],
            });

            if (!action) return;

            if (action === "status") {
              context.ui.toast.show({
                title: "Capri",
                message: `Persona link ${active.glitchLevel === "off" ? "quiet" : "online"} · OpenCode ${context.app.version}`,
                variant: "info",
              });
              return;
            }

            await updateSettings((draft) => {
              if (action === "boot") draft.bootSplash = !active.bootSplash;
              if (action === "glitch") {
                draft.glitchLevel = active.glitchLevel === "off" ? "subtle" : "off";
              }
              if (action === "motion") draft.reducedMotion = !active.reducedMotion;
            });

            context.ui.toast.show({
              title: "Capri",
              message: "Persona settings updated",
              variant: "success",
              duration: 2_000,
            });
          },
        },
      ],
    }));

    const stopExecutionEvents = context.data.on("session.execution.succeeded", triggerGlitch);

    return () => {
      stopExecutionEvents();
      removeBoot();
      removeMark();
      if (glitchTimer) clearTimeout(glitchTimer);
    };
  },
});
