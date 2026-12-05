import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const theme = JSON.parse(
  await readFile(new URL("../theme/capri.json", import.meta.url), "utf8"),
);

assert.equal(theme.$schema, "https://opencode.ai/theme.json");
assert.ok(theme.base, "theme.base is required");
assert.ok(theme.dark, "theme.dark is required");

const requiredHues = [
  "gray",
  "red",
  "orange",
  "yellow",
  "green",
  "cyan",
  "blue",
  "purple",
  "accent",
  "interactive",
  "neutral",
];

for (const hue of requiredHues) {
  assert.ok(theme.dark.hue[hue], `theme.dark.hue.${hue} is required`);
}

for (const name of ["gray", "red", "orange", "yellow", "green", "cyan", "blue", "purple"]) {
  for (const step of [100, 200, 300, 400, 500, 600, 700, 800, 900]) {
    assert.match(
      theme.dark.hue[name][String(step)],
      /^#[0-9a-f]{6}$/i,
      `theme.dark.hue.${name}.${step} must be a hex color`,
    );
  }
}

const requiredBaseGroups = [
  "categorical",
  "text",
  "background",
  "border",
  "scrollbar",
  "diff",
  "find",
  "syntax",
  "markdown",
];

for (const group of requiredBaseGroups) {
  assert.ok(theme.base[group], `theme.base.${group} is required`);
}

const syntaxKeys = [
  "comment",
  "keyword",
  "function",
  "variable",
  "string",
  "number",
  "type",
  "operator",
  "punctuation",
];
const markdownKeys = [
  "text",
  "heading",
  "link",
  "linkText",
  "code",
  "blockQuote",
  "emphasis",
  "strong",
  "horizontalRule",
  "listItem",
  "listEnumeration",
  "image",
  "imageText",
  "codeBlock",
];

for (const key of syntaxKeys) assert.ok(theme.base.syntax[key], `syntax.${key} is required`);
for (const key of markdownKeys) {
  assert.ok(theme.base.markdown[key], `markdown.${key} is required`);
}

function resolveColor(value) {
  if (!value.startsWith("$hue.")) return value;
  const [, hue, step] = value.split(".");
  return theme.dark.hue[hue]?.[step];
}

function luminance(hex) {
  const channels = [1, 3, 5].map((offset) => {
    const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(foreground, background) {
  const foregroundLuminance = luminance(resolveColor(foreground));
  const backgroundLuminance = luminance(resolveColor(background));
  const lighter = Math.max(foregroundLuminance, backgroundLuminance);
  const darker = Math.min(foregroundLuminance, backgroundLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}

const contrastChecks = [
  ["primary text", theme.base.text.base, theme.base.background.base, 7],
  ["muted text", theme.base.text.muted, theme.base.background.base, 4.5],
  ["green accent", theme.base.markdown.heading, theme.base.background.base, 4.5],
  ["cyan accent", theme.base.syntax.function, theme.base.background.base, 4.5],
  ["danger text", theme.base.text.feedback.error.base, theme.base.background.base, 4.5],
  ["primary action text", theme.base.text.action.primary.base, theme.base.background.action.primary.base, 7],
];

for (const [name, foreground, background, minimum] of contrastChecks) {
  const ratio = contrast(foreground, background);
  assert.ok(ratio >= minimum, `${name} contrast ${ratio.toFixed(2)} is below ${minimum}:1`);
}

console.log("theme/capri.json is structurally valid");
