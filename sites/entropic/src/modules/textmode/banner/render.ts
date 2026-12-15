import figlet from "figlet";
import bloody from "figlet/fonts/Bloody";
import type { HomeBanner } from "../../../config";
import { extraGlyphs } from "./glyphs";

const font = "Bloody";
figlet.parseFont(font, withGlyphs(bloody, extraGlyphs), true);

/**
 * Draws `text` in FIGlet's Bloody font, plus the characters in `extraGlyphs`. Returns the hand-tuned
 * `defaultArt` when `text` is empty, matches `defaultText`, or has characters the font can't draw, which FIGlet
 * would otherwise drop silently.
 */
export function renderBanner({ text, defaultText, defaultArt }: HomeBanner): string {
  const normalized = normalize(text);

  if (normalized === "" || normalized === normalize(defaultText)) {
    return defaultArt;
  }

  const missing = [...new Set(normalized)].filter((char) => char !== " " && !drawable(char));

  if (missing.length > 0) {
    console.warn(
      `[home banner] The ${font} font can't draw ${missing.map((char) => JSON.stringify(char)).join(", ")} in ${JSON.stringify(text)}; showing the default banner.`
    );
    return defaultArt;
  }

  return tidy(figlet.textSync(normalized, { font }));
}

/** Writes `glyphs` over the matching printable-ASCII characters of a FIGlet font file. */
function withGlyphs(fontData: string, glyphs: Record<string, string[]>): string {
  const lines = fontData.split(/\r?\n/);
  const [, height, , , , comments] = lines[0].split(" ").map(Number);

  for (const [char, rows] of Object.entries(glyphs)) {
    const code = char.charCodeAt(0);
    const width = cellCount(rows[0]);
    if (code < 32 || code > 126 || rows.length !== height || rows.some((row) => cellCount(row) !== width)) {
      throw new Error(`Banner glyph ${JSON.stringify(char)} must be printable ASCII, ${height} rows of equal width.`);
    }

    const start = 1 + comments + (code - 32) * height;
    rows.forEach((row, index) => {
      lines[start + index] = `${row}${index === height - 1 ? "@@" : "@"}`;
    });
  }

  return lines.join("\n");
}

function cellCount(row: string): number {
  return [...row].length;
}

function normalize(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

function drawable(char: string): boolean {
  return figlet.textSync(char, { font }).trim() !== "";
}

function tidy(art: string): string {
  const lines = art.split("\n").map((line) => line.trimEnd());

  while (lines.length > 0 && lines[0] === "") {
    lines.shift();
  }
  while (lines.length > 0 && lines[lines.length - 1] === "") {
    lines.pop();
  }

  return lines.join("\n");
}
