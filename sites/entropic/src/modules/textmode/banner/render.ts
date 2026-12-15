import figlet from "figlet";
import bloody from "figlet/fonts/Bloody";
import type { HomeBanner } from "../../../config";

const font = "Bloody";
figlet.parseFont(font, bloody);

/**
 * Draws `text` in FIGlet's Bloody font. Returns the hand-tuned `defaultArt` when `text` is empty, matches
 * `defaultText`, or has characters Bloody can't draw: it has only letters (case-insensitive) and spaces, and
 * would silently drop anything else.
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
