export type AaStyle = {
  id: string;
  /** The FIGlet font name the data is registered under. */
  font: string;
  /** Loaded on first use, so only the fonts someone picks are downloaded. */
  load: () => Promise<{ default: string }>;
  /** Adds the repo's hand-drawn digits and `- ? :` from `@figlet-glyphs`, which Bloody lacks. */
  extraGlyphs?: boolean;
};

export const aaStyles: AaStyle[] = [
  { id: "bloody", font: "Bloody", load: () => import("figlet/fonts/Bloody"), extraGlyphs: true },
  { id: "ansi-shadow", font: "ANSI Shadow", load: () => import("figlet/fonts/ANSI Shadow") },
  { id: "slant", font: "Slant", load: () => import("figlet/fonts/Slant") },
  { id: "standard", font: "Standard", load: () => import("figlet/fonts/Standard") },
  { id: "small", font: "Small", load: () => import("figlet/fonts/Small") },
  { id: "doom", font: "Doom", load: () => import("figlet/fonts/Doom") },
  { id: "calvin-s", font: "Calvin S", load: () => import("figlet/fonts/Calvin S") },
  { id: "graffiti", font: "Graffiti", load: () => import("figlet/fonts/Graffiti") },
];

export const defaultStyleId = "slant";

export function findStyle(id: string): AaStyle | undefined {
  return aaStyles.find((style) => style.id === id);
}
