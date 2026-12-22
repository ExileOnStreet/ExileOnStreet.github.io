import { extraGlyphs, withGlyphs } from "@figlet-glyphs";
import figlet from "figlet";
import { type AaStyle, findStyle } from "./styles";

export const maxTextLength = 24;

export type AaResult = {
  art: string;
  /** Characters the style can't draw; they are left out of `art`. */
  missing: string[];
};

const fonts = new Map<string, Promise<void>>();
const drawableCache = new Map<string, boolean>();

/** Draws `text` in the style `styleId`. Text longer than `maxTextLength` is cut. */
export async function renderAa(text: string, styleId: string): Promise<AaResult> {
  const style = findStyle(styleId);

  if (!style) {
    throw new Error(`Unknown style ${JSON.stringify(styleId)}.`);
  }

  await loadFont(style);

  const chars = [...text.slice(0, maxTextLength)];
  const missing = [...new Set(chars.filter((char) => char !== " " && !drawable(style, char)))];
  const kept = chars.filter((char) => !missing.includes(char)).join("");

  return { art: kept.trim() === "" ? "" : tidy(figlet.textSync(kept, { font: style.font })), missing };
}

function loadFont(style: AaStyle): Promise<void> {
  let ready = fonts.get(style.id);

  if (!ready) {
    ready = style.load().then(({ default: data }) => {
      figlet.parseFont(style.font, style.extraGlyphs ? withGlyphs(data, extraGlyphs) : data);
    });
    // A failed download can be retried by picking the style again.
    ready.catch(() => fonts.delete(style.id));
    fonts.set(style.id, ready);
  }

  return ready;
}

function drawable(style: AaStyle, char: string): boolean {
  const key = `${style.id}\u0000${char}`;
  let result = drawableCache.get(key);

  if (result === undefined) {
    const code = char.codePointAt(0) ?? 0;
    // Gohu, the font the art is shown in, only covers what these fonts draw for printable ASCII.
    result = code >= 32 && code <= 126 && figlet.textSync(char, { font: style.font }).trim() !== "";
    drawableCache.set(key, result);
  }

  return result;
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
