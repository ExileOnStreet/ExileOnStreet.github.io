import figlet from "figlet";
import bloody from "figlet/fonts/Bloody";
import type { HomeBanner } from "../../../config";
import type { BannerArt, BannerWordArt } from "./frame";
import { extraGlyphs } from "./glyphs";

const font = "Bloody";
const [, , baseline] = bloody.split(/\r?\n/, 1)[0].split(" ").map(Number);
const cursorCell = "██";
figlet.parseFont(font, withGlyphs(bloody, extraGlyphs), true);

/**
 * Draws each of `words` in FIGlet's Bloody font, plus the characters in `extraGlyphs`, for the typing banner.
 * A word matching `defaultText` uses the hand-tuned `defaultArt`. Words with characters the font can't draw,
 * which FIGlet would drop silently, are skipped with a warning; if none are left, the banner is `defaultArt`.
 */
export function renderBannerArt({ words, defaultText, defaultArt }: HomeBanner): BannerArt {
  const normalizedDefault = normalize(defaultText);
  const drawn = words.map(normalize).flatMap((word): BannerWordArt[] => {
    if (word === "") {
      return [];
    }

    const missing = [...new Set(word)].filter((char) => char !== " " && !drawable(char));

    if (missing.length > 0) {
      console.warn(
        `[home banner] The ${font} font can't draw ${missing.map((char) => JSON.stringify(char)).join(", ")} in ${JSON.stringify(word)}; skipping it.`
      );
      return [];
    }

    return [wordArt(word, word === normalizedDefault ? defaultArt : figlet.textSync(word, { font }))];
  });

  return layout(drawn.length > 0 ? drawn : [wordArt(normalizedDefault, defaultArt)]);
}

function wordArt(word: string, art: string): BannerWordArt {
  const rows = art.split(/\r?\n/).map((row) => row.trimEnd());
  const cuts = [...word].map((_, index) => maxWidth(figlet.textSync(word.slice(0, index + 1), { font }).split("\n")));

  if (cuts.length > 0) {
    cuts[cuts.length - 1] = Math.max(cuts[cuts.length - 1], maxWidth(rows));
  }

  return { text: word, rows, cuts };
}

/** Gives every word the same rows, dropping the blank rows all of them share at the top and bottom. */
function layout(words: BannerWordArt[]): BannerArt {
  const height = Math.max(...words.map((word) => word.rows.length));
  const padded = words.map((word) => ({
    ...word,
    rows: [...word.rows, ...Array<string>(height - word.rows.length).fill("")]
  }));
  const blank = (index: number) => padded.every((word) => word.rows[index] === "");

  let top = 0;
  while (top < height && blank(top)) {
    top += 1;
  }
  let bottom = height;
  while (bottom > top && blank(bottom - 1)) {
    bottom -= 1;
  }

  return {
    words: padded.map((word) => ({ ...word, rows: word.rows.slice(top, bottom) })),
    width: Math.max(...padded.map((word) => Math.max(maxWidth(word.rows), word.cuts.at(-1) ?? 0))),
    cursor: Array.from({ length: bottom - top }, (_, index) =>
      index + top < baseline ? cursorCell : " ".repeat(cellCount(cursorCell))
    )
  };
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

function maxWidth(rows: string[]): number {
  return Math.max(0, ...rows.map(cellCount));
}

function normalize(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

function drawable(char: string): boolean {
  return figlet.textSync(char, { font }).trim() !== "";
}
