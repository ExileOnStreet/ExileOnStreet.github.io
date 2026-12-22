/**
 * Characters FIGlet's Bloody font leaves out, drawn in its style for this repo: five body rows, then five rows
 * of drips. Every row of a glyph must have the same width, in characters. Shared by Entropic's home banner and
 * Token Template's AA generator through the `@figlet-glyphs` alias.
 */
// biome-ignore format: one row per line keeps each glyph readable as a picture.
export const extraGlyphs: Record<string, string[]> = {
  "0": [
    " ▒█████  ",
    "▒██▒ ▄██▒",
    "▒██░▀ ██▒",
    "▒██   ██░",
    "░ ████▓▒░",
    "░ ▒░▒░▒░ ",
    "  ░ ▒ ▒░ ",
    "░ ░ ░ ▒  ",
    "    ░ ░  ",
    "         "
  ],
  "1": [
    "  ▄██▓",
    "▓█▓██▒",
    "  ▒██▒",
    "  ░██░",
    "  ░██░",
    "  ░▓  ",
    "   ▒ ░",
    "   ▒ ░",
    "   ░  ",
    "      "
  ],
  "2": [
    " ▄█████▄ ",
    "▒██▀  ██▒",
    "░   ▄██▀░",
    "  ▄██▀▒ ░",
    "▒███████▒",
    "░▒▒ ▓░▒░▒",
    "░░▒ ▒ ░ ▒",
    "░ ░ ░ ░ ░",
    "  ░ ░    ",
    "░        "
  ],
  "3": [
    "▒██████▄ ",
    "░    ▀██▒",
    "   ████░ ",
    "     ▄██▒",
    "▒██████▀░",
    "░▒▓▒▒ ▒░ ",
    "░ ▒  ░ ░ ",
    "  ░  ░   ",
    "     ░   ",
    "         "
  ],
  "4": [
    "▓██   ██▓",
    "▒██   ██▒",
    "░████████",
    "      ██▒",
    "      ██░",
    "      ▓▒░",
    "      ▒ ░",
    "      ░  ",
    "      ░  ",
    "         "
  ],
  "5": [
    "▒███████ ",
    "▒██    ▒ ",
    "░▓█████▄ ",
    "      ██▒",
    "▒██████▒▒",
    "▒ ▒▓▒ ▒ ░",
    "░ ░▒  ░ ░",
    "░  ░  ░  ",
    "      ░  ",
    "         "
  ],
  "6": [
    "  ▄████▄ ",
    " ██▒  ▀▒ ",
    "▒██▄███▄ ",
    "░▓█  ██▓ ",
    "░▒▓███▀▒ ",
    " ░▒   ▒  ",
    "  ░   ░  ",
    "░ ░   ░  ",
    "      ░  ",
    "         "
  ],
  "7": [
    "▒███████▒",
    "▒    ▄█▀░",
    "░  ▄██▒░ ",
    "  ▓██▒  ░",
    " ▒██▒    ",
    " ▒▓▒░    ",
    " ░▒ ░    ",
    " ░░      ",
    "  ░      ",
    "         "
  ],
  "8": [
    " ▄████▄  ",
    "▒██  ██▒ ",
    "░▒████▒  ",
    "▒██  ██▒ ",
    "░▒████▓▒ ",
    "░▒▓▒▒▓▒░ ",
    " ░▒  ▒░  ",
    "  ░  ░   ",
    "     ░   ",
    "         "
  ],
  "9": [
    " ▄████▄  ",
    "▒██  ██▒ ",
    "░▓█████▒ ",
    "    ▄██░ ",
    " ▒████▀  ",
    " ░▒▓▒░   ",
    " ░ ▒ ░   ",
    "   ░ ░   ",
    "     ░   ",
    "         "
  ],
  "-": [
    "       ",
    "       ",
    "▒▄▄▄▄▄ ",
    "░▀▀▀▀▀▒",
    "       ",
    " ░▒ ▒░ ",
    "  ░ ░  ",
    "   ░   ",
    "       ",
    "       "
  ],
  "?": [
    " ▄████▄ ",
    "▒██  ██▒",
    "░   ▄██░",
    "   ██▀  ",
    "   ▄▄   ",
    "  ░▀▀▒  ",
    "  ░  ░  ",
    "     ░  ",
    "  ░     ",
    "        "
  ],
  ":": [
    "    ",
    "▒▄▄ ",
    "░▀▀▒",
    "    ",
    "▒▄▄ ",
    "░▀▀▒",
    "░  ░",
    "   ░",
    "░   ",
    "    "
  ]
};

/** Writes `glyphs` over the matching printable-ASCII characters of a FIGlet font file. */
export function withGlyphs(fontData: string, glyphs: Record<string, string[]>): string {
  const lines = fontData.split(/\r?\n/);
  const [, height, , , , comments] = lines[0].split(" ").map(Number);

  for (const [char, rows] of Object.entries(glyphs)) {
    const code = char.charCodeAt(0);
    const width = [...rows[0]].length;
    if (code < 32 || code > 126 || rows.length !== height || rows.some((row) => [...row].length !== width)) {
      throw new Error(`Banner glyph ${JSON.stringify(char)} must be printable ASCII, ${height} rows of equal width.`);
    }

    const start = 1 + comments + (code - 32) * height;
    rows.forEach((row, index) => {
      lines[start + index] = `${row}${index === height - 1 ? "@@" : "@"}`;
    });
  }

  return lines.join("\n");
}
