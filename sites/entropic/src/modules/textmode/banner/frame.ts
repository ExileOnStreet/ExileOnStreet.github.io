export type BannerWordArt = {
  text: string;
  rows: string[];
  /** `cuts[k]` is the column where the art of the first `k + 1` characters ends. */
  cuts: number[];
};

export type BannerArt = {
  words: BannerWordArt[];
  /** Width of the widest word, in characters, counting the blank columns after its last character. */
  width: number;
  /** One cell per row, as wide as the cursor; blank below the letters' baseline. */
  cursor: string[];
};

/**
 * The first `typed` characters of `word`, with the cursor after them when `cursorOn`. Every frame is padded to
 * the widest word plus the cursor, so the centered home page doesn't shift while words are typed.
 */
export function bannerFrame(art: BannerArt, word: BannerWordArt, typed: number, cursorOn: boolean): string {
  const count = Math.max(0, Math.min(typed, word.cuts.length));
  const cut = count === 0 ? 0 : (word.cuts[count - 1] ?? 0);
  const cursorWidth = [...(art.cursor[0] ?? "")].length;
  const frameWidth = art.width + cursorWidth;

  return word.rows
    .map((row, index) => {
      const shown = [...row].slice(0, cut).join("").padEnd(cut, " ");
      const cursor = cursorOn ? (art.cursor[index] ?? "") : "";
      return `${shown}${cursor}`.padEnd(frameWidth, " ");
    })
    .join("\n");
}
