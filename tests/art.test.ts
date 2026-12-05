import assert from "node:assert/strict";
import test from "node:test";
import {
  EYE_ART,
  artWidth,
  asAscii,
  supportsUnicode,
  trimArt,
} from "../src/art.ts";

test("the full eye motif fits an 80-column terminal", () => {
  assert.ok(artWidth(EYE_ART) <= 72);
  assert.ok(EYE_ART.length >= 14);
});

test("ASCII fallback stays readable and contains no block glyphs", () => {
  const rendered = asAscii(trimArt(EYE_ART)).join("\n");
  assert.match(rendered, /####/);
  assert.match(rendered, /O/);
  assert.doesNotMatch(rendered, /[█▓◆✦]/);
});

test("unicode support falls back for dumb or C terminals", () => {
  assert.equal(supportsUnicode({ TERM: "dumb" }), false);
  assert.equal(supportsUnicode({ LANG: "C" }), false);
  assert.equal(supportsUnicode({ TERM: "xterm-256color", LANG: "en_US.UTF-8" }), true);
});
