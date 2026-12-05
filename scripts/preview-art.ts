import { COMPACT_EYE_ART, EYE_ART, artWidth, asAscii, trimArt } from "../src/art.ts";

console.log(`full=${artWidth(EYE_ART)} compact=${artWidth(COMPACT_EYE_ART)}`);
console.log(asAscii(trimArt(EYE_ART)).join("\n"));
