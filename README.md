# Capri for OpenCode

A small TUI companion and dark theme for OpenCode, inspired by Capri's angular
green mask and segmented cyan eyes from *Cyberpunk: Edgerunners II*.

The project contains two independent deliverables:

- `theme/capri.json` is a complete OpenCode dark theme.
- `./tui` is a local TUI-only OpenCode plugin.

The theme keeps working if the plugin is removed. The plugin uses semantic
OpenCode theme tokens for normal text and surfaces, so it also remains readable
when another theme is selected.

This is an unofficial, fan-inspired project and is not affiliated with the
owners or creators of *Cyberpunk: Edgerunners II*.

## Compatibility

The current development baseline is:

- OpenCode `@opencode/plugin` `2.4.4`
- OpenTUI `0.9.12` for development
- OpenTUI peers `>=0.8.0`
- SolidJS `1.9.x`

The package follows the V2 TUI plugin shape documented by OpenCode. It does not
patch OpenCode or access private host renderables.

## Install the OpenCode CLI on Windows

`npm install` in this repository installs the plugin SDK and development
dependencies. It does not install the `opencode` CLI.

The official Windows installation method is the standalone CLI binary. From the
repository root, install it into the ignored local `.tools` directory:

```powershell
New-Item -ItemType Directory -Force .tools | Out-Null
Invoke-WebRequest `
  -Uri "https://opencode.ai/update/api/latest/cli/opencode/opencode-windows-x64.zip" `
  -OutFile ".tools/opencode-windows-x64.zip"
Expand-Archive ".tools/opencode-windows-x64.zip" ".tools/opencode" -Force
Get-ChildItem ".tools/opencode" -Recurse -Filter opencode.exe
```

Run the discovered executable by its full path. If the x64 build reports an
instruction-set error, use `opencode-windows-x64-baseline.zip` instead.

## Install the theme

Global installation:

```bash
mkdir -p ~/.config/opencode/themes
cp theme/capri.json ~/.config/opencode/themes/capri.json
```

Project-local installation:

```bash
mkdir -p .opencode/themes
cp theme/capri.json .opencode/themes/capri.json
```

Restart OpenCode and run `/themes`, then select `capri`. A project-local theme
overrides the global theme with the same filename.

## Install the plugin locally

First install the package dependencies:

```bash
npm install
```

Add this repository to the `plugins` array in the global
`~/.config/opencode/cli.json`. Use an absolute path on Windows:

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "plugins": [
    "C:/git/capri-extentions/opencode-capri-plugin"
  ]
}
```

For a project-local plugin entry, a path relative to the directory where the
TUI starts also works:

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "plugins": [
    "./opencode-capri-plugin"
  ]
}
```

Restart OpenCode after changing `cli.json`.

## Use

On TUI launch, Capri briefly displays her eye mask, then returns the full screen
to the standard OpenCode interface. The sequence appears at most once per TUI
launch. Pressing Enter or Escape dismisses it while still forwarding the key to
the underlying interface.

During normal work, only a compact `◢ CAPRI // LINK` signature appears in the
home footer.

Run:

```text
/capri
```

to inspect or change:

- boot splash;
- subtle glitches;
- reduced motion.

The defaults are:

```json
{
  "bootSplash": true,
  "glitchLevel": "subtle",
  "reducedMotion": false
}
```

The `/capri` command is also available in the command palette. The plugin does
not claim a global keyboard shortcut.

## Visual behavior

- Green is the primary interface accent.
- Magenta appears only in brief glitch or hair fragments.
- Cyan belongs to Capri's eyes and a few highlights.
- Large backgrounds stay close to black.
- User messages, code, diffs, tool output and permission prompts are never
  glitched or replaced.

The eye motif has full and compact Unicode variants. A plain ASCII variant is
used when OpenCode runs under a dumb or non-UTF-8 terminal locale. `NO_COLOR`
renders the motif in the active theme's normal text color.

## Verify

Static checks that do not require OpenCode:

```bash
npm run validate:theme
npm test
npm run preview:art
```

With dependencies installed:

```bash
npm run typecheck
npm run check
```

The real TUI smoke test should cover `/capri`, theme selection, prompt input,
tool output, diffs, errors, permission dialogs, terminal resize, and widths of
80, 100 and 120 columns.

## Remove

To disable the plugin, remove this package from `plugins` in `cli.json` and
restart OpenCode.

To remove the theme, delete the installed `capri.json` from either:

```text
~/.config/opencode/themes/capri.json
.opencode/themes/capri.json
```

Removing the plugin does not remove or alter the normal OpenCode session,
prompt, tool, or permission behavior.

## Limitations

- The plugin is TUI-only.
- The eye art uses terminal glyphs and colors; no runtime image rendering or
  network requests are used.
- The welcome overlay requires a terminal at least 36 columns wide. At narrow
  widths it falls back to a single text line.
- The package currently targets the public OpenCode V2 TUI API. Re-run the
  smoke test after upgrading OpenCode.

## Development layout

```text
theme/capri.json                 complete dark theme
src/tui.tsx                      plugin entrypoint and registrations
src/config.ts                    settings and normalization
src/effects.ts                   throttled glitch policy
src/art.ts                       eye matrix and ASCII fallback
src/components/                  Capri-owned UI
tests/                           settings, effects, and art tests
scripts/validate-theme.mjs       structural theme validation
```

No commits, private OpenCode internals, runtime downloads, or automatic shell
commands are part of the plugin.
