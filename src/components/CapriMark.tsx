/** @jsxImportSource @opentui/solid */
import { Show, type Accessor } from "solid-js";
import type { Store } from "solid-js/store";
import { type usePlugin } from "@opencode/plugin/tui";
import { CAPRI_PALETTE } from "../art.ts";
import { normalizeSettings, type CapriSettings } from "../config.ts";

type PluginContext = ReturnType<typeof usePlugin>;

type Props = {
  context: PluginContext;
  settings: Store<CapriSettings>;
  glitch: Accessor<boolean>;
};

export function CapriMark(props: Props) {
  const mono = Boolean(process.env.NO_COLOR);
  const settings = () => normalizeSettings(props.settings);
  const signal = () => {
    if (settings().glitchLevel === "off" || settings().reducedMotion) return "LINK";
    return props.glitch() ? "SIGNAL" : "LINK";
  };

  return (
    <text selectable={false} fg={props.context.theme.text.muted}>
      <span style={{ fg: mono ? props.context.theme.text.base : CAPRI_PALETTE.green }}>◢ CAPRI</span>
      <span style={{ fg: props.context.theme.text.muted }}> // </span>
      <Show
        when={props.glitch()}
        fallback={<span style={{ fg: props.context.theme.text.muted }}>{signal()}</span>}
      >
        <span style={{ fg: mono ? props.context.theme.text.base : CAPRI_PALETTE.magenta }}>
          {signal()}
        </span>
      </Show>
    </text>
  );
}
