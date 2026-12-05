/** @jsxImportSource @opentui/solid */
import { Show, createEffect, createSignal, onCleanup, onMount } from "solid-js";
import type { Store } from "solid-js/store";
import { type usePlugin } from "@opencode/plugin/tui";
import { CAPRI_PALETTE } from "../art.ts";
import {
  effectsEnabled,
  normalizeSettings,
  type BootState,
  type CapriSettings,
} from "../config.ts";
import { CapriEyes, type BootPhase } from "./CapriEyes.tsx";

type PluginContext = ReturnType<typeof usePlugin>;

type Props = {
  context: PluginContext;
  settings: Store<CapriSettings>;
  boot: Store<BootState>;
  setBoot: (mutation: (draft: BootState) => void) => void;
};

const PHASE_DELAYS = {
  scan: 500,
  settle: 1_050,
  hide: 1_850,
} as const;

const REDUCED_HIDE_DELAY = 900;

export function BootSplash(props: Props) {
  const [phase, setPhase] = createSignal<BootPhase>("settle");
  const [glitch, setGlitch] = createSignal(false);
  const timers: ReturnType<typeof setTimeout>[] = [];

  const clearTimers = () => {
    for (const timer of timers.splice(0)) clearTimeout(timer);
  };

  const schedule = (callback: () => void, delay: number) => {
    timers.push(setTimeout(callback, delay));
  };

  const hide = () => {
    clearTimers();
    setGlitch(false);
    if (props.boot.active) {
      props.setBoot((draft) => {
        draft.active = false;
      });
    }
  };

  onMount(() => {
    if (props.boot.seen) return;

    props.setBoot((draft) => {
      draft.seen = true;
    });

    const settings = normalizeSettings(props.settings);
    if (!settings.bootSplash) return;

    props.setBoot((draft) => {
      draft.active = true;
    });

    if (settings.reducedMotion) {
      setPhase("settle");
      schedule(hide, REDUCED_HIDE_DELAY);
      return;
    }

    setPhase("reveal");
    schedule(() => {
      setPhase("scan");
      if (effectsEnabled(settings)) {
        setGlitch(true);
        schedule(() => setGlitch(false), 180);
      }
    }, PHASE_DELAYS.scan);
    schedule(() => setPhase("settle"), PHASE_DELAYS.settle);
    schedule(hide, PHASE_DELAYS.hide);
  });

  createEffect(() => {
    if (!props.boot.active) clearTimers();
  });

  onCleanup(clearTimers);

  const status = () => {
    if (phase() === "reveal") return "INITIALIZING";
    if (phase() === "scan") return "SCANNING IRIS";
    return "PERSONA LINKED";
  };

  return (
    <Show when={props.boot.active && normalizeSettings(props.settings).bootSplash}>
      <box
        position="absolute"
        top={0}
        left={0}
        width="100%"
        height="100%"
        alignItems="center"
        justifyContent="center"
        backgroundColor="transparent"
        zIndex={100}
      >
        <box flexDirection="column" alignItems="center" paddingLeft={2} paddingRight={2}>
          <text selectable={false} fg={props.context.theme.text.muted}>
            <span style={{ fg: CAPRI_PALETTE.green }}>CAPRI</span>
            {" // OPEN TERMINAL EXPERIENCE"}
          </text>

          <CapriEyes context={props.context} phase={phase} glitch={glitch} />

          <text selectable={false} fg={props.context.theme.text.muted}>
            <span style={{ fg: CAPRI_PALETTE.cyan }}>PERSONA LINK</span>
            {" · "}
            <Show
              when={glitch()}
              fallback={<span style={{ fg: CAPRI_PALETTE.green }}>{status()}</span>}
            >
              <span style={{ fg: CAPRI_PALETTE.magenta }}>{status()}</span>
            </Show>
          </text>
          <text selectable={false} fg={props.context.theme.text.faint}>
            {normalizeSettings(props.settings).reducedMotion
              ? "PERSONA LINK READY"
              : "ENTER / ESC TO DISMISS"}
          </text>
        </box>
      </box>
    </Show>
  );
}
