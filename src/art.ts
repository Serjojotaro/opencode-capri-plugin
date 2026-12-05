export const CAPRI_PALETTE = {
  void: "#080A0D",
  panel: "#101419",
  panelRaised: "#171D23",
  green: "#A6FF35",
  magenta: "#FF36A6",
  cyan: "#8DEBFA",
  text: "#E9EDF0",
  muted: "#89939E",
  border: "#303943",
  danger: "#FF526A",
} as const;

type ArtTone = "mask" | "outline" | "iris" | "pupil" | "glint" | "hair" | "void";

export type ArtCell = {
  char: string;
  tone: ArtTone;
};

const TOKEN_MAP: Record<string, ArtCell> = {
  "#": { char: "█", tone: "mask" },
  o: { char: "▓", tone: "outline" },
  s: { char: "·", tone: "void" },
  i: { char: "▓", tone: "iris" },
  I: { char: "█", tone: "iris" },
  P: { char: "█", tone: "pupil" },
  G: { char: "✦", tone: "glint" },
  M: { char: "◆", tone: "hair" },
};

// The mask is intentionally asymmetric. Capri should read as a character, not
// as two generic glowing robot eyes.
const EYE_ROWS = [
  "                 #############################         M       ",
  "           #########################################           ",
  "        ###############################################        ",
  "      ####################          #####          ############",
  "     ###################              ###              ########",
  "     ##################    iiii       ###       iiii    ########",
  "     ##################   iIPGIi      ###      iIPGIi   ########",
  "     ##################    iiii       ###       iiii    ########",
  "      ###################              ###              ########",
  "       ####################          #####          ############",
  "         ###############################################        ",
  "           #########################################           ",
  "             #####################################             ",
  "                ###############################                ",
  "                     #############                            ",
  "              #######################                         ",
] as const;

const COMPACT_ROWS = [
  "   M  ###################  ",
  "    #######################",
  "  ########   ###   ########",
  "  ###### iGI ### iGI ######",
  "  ###### iii ### iii ######",
  "  ########   ###   ########",
  "    #######################",
  "        #########          ",
] as const;

export type EyeArt = readonly (readonly ArtCell[])[];

function parse(rows: readonly string[]): EyeArt {
  return rows.map((row) =>
    Array.from(row, (token) => TOKEN_MAP[token] ?? { char: " ", tone: "void" as const }),
  );
}

export const EYE_ART = parse(EYE_ROWS);
export const COMPACT_EYE_ART = parse(COMPACT_ROWS);

export function artWidth(art: EyeArt): number {
  return art.reduce((width, row) => Math.max(width, row.length), 0);
}

export function trimArt(art: EyeArt): EyeArt {
  return art.map((row) => {
    const cells = [...row];
    while (cells.at(-1)?.char === " ") cells.pop();
    return cells;
  });
}

export function asAscii(art: EyeArt): string[] {
  return art.map((row) =>
    row
      .map((cell) => {
        if (cell.char === " ") return " ";
        if (cell.tone === "mask") return "#";
        if (cell.tone === "outline") return "%";
        if (cell.tone === "iris") return "O";
        if (cell.tone === "pupil") return "@";
        if (cell.tone === "glint") return "*";
        if (cell.tone === "hair") return "~";
        return ".";
      })
      .join("")
      .trimEnd(),
  );
}

export function supportsUnicode(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.TERM === "dumb") return false;
  if (env.LC_ALL === "C" || env.LANG === "C") return false;
  return true;
}
