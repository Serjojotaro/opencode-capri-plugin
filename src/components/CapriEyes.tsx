/** @jsxImportSource @opentui/solid */
import { For, Show, createSignal, onCleanup, onMount, type Accessor } from "solid-js";
import { type usePlugin } from "@opencode/plugin/tui";
import type { RGBA } from "@opentui/core";
import {
  CAPRI_PALETTE,
  COMPACT_EYE_ART,
  EYE_ART,
  type ArtCell,
  supportsUnicode,
  trimArt,
} from "../art.ts";

type PluginContext = ReturnType<typeof usePlugin>;
export type BootPhase = "reveal" | "scan" | "settle";

type Props = {
  context: PluginContext;
  phase: Accessor<BootPhase>;
  glitch: Accessor<boolean>;
};

function colorFor(cell: ArtCell, context: PluginContext, mono: boolean): string | RGBA {
  if (mono) return context.theme.text.base;

  switch (cell.tone) {
    case "mask":
      return CAPRI_PALETTE.green;
    case "outline":
      return "#0A0C0F";
    case "iris":
      return CAPRI_PALETTE.cyan;
    case "pupil":
      return "#102C5B";
    case "glint":
      return CAPRI_PALETTE.text;
    case "hair":
      return CAPRI_PALETTE.magenta;
    case "void":
      return context.theme.text.faint;
  }
}

export function CapriEyes(props: Props) {
  const mono = Boolean(process.env.NO_COLOR);
  const unicode = supportsUnicode();
  const [terminalWidth, setTerminalWidth] = createSignal(props.context.renderer.width);
  const wide = () => terminalWidth() >= 76;
  const art = () => trimArt(wide() ? EYE_ART : COMPACT_EYE_ART);
  const scanShift = () => props.phase() === "scan" && props.glitch();

  onMount(() => {
    const updateWidth = () => setTerminalWidth(props.context.renderer.width);
    props.context.renderer.on("resize", updateWidth);
    onCleanup(() => props.context.renderer.off("resize", updateWidth));
  });

  return (
    <Show
      when={terminalWidth() >= 36}
      fallback={<text fg={CAPRI_PALETTE.green}>CAPRI // PERSONA LINK</text>}
    >
      <Show
        when={unicode}
        fallback={
          <box flexDirection="column" alignItems="center">
            <For each={art()}>
              {(row, index) => (
                <text
                  selectable={false}
                  fg={
                    scanShift() && index() === 5
                      ? CAPRI_PALETTE.magenta
                      : mono
                        ? props.context.theme.text.base
                        : CAPRI_PALETTE.green
                  }
                >
                  {row
                    .map((cell) => {
                      if (cell.char === " ") return " ";
                      if (cell.tone === "mask") return "#";
                      if (cell.tone === "iris") return "0";
                      if (cell.tone === "pupil") return "@";
                      if (cell.tone === "glint") return "*";
                      if (cell.tone === "hair") return "~";
                      return "%";
                    })
                    .join("")}
                </text>
              )}
            </For>
          </box>
        }
      >
        <box flexDirection="column" alignItems="center">
          <For each={art()}>
            {(row, index) => {
              const shifted = () =>
                scanShift() && index() === 5 ? row.slice(Math.min(4, row.length)) : row;

              return (
                <text selectable={false}>
                  <Show when={scanShift() && index() === 5}>
                    <span style={{ fg: CAPRI_PALETTE.magenta }}>▚▚▚ </span>
                  </Show>
                  <For each={shifted()}>
                    {(cell) => (
                      <span style={{ fg: colorFor(cell, props.context, mono) }}>
                        {cell.char}
                      </span>
                    )}
                  </For>
                </text>
              );
            }}
          </For>
        </box>
      </Show>
    </Show>
  );
}
