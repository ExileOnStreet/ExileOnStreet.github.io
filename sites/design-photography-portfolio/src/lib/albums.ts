import { getCollection, type CollectionEntry } from "astro:content";
import imageInfo from "@/data/imageInfo.json";
import { locales } from "@/i18n";
import { withBase } from "@/utils/withBase";

export type Photo = {
  /** Image path with the base path and without an extension; `.webp` and `.avif` files sit next to each other. */
  src: string;
  width: number;
  height: number;
  album: string;
  /** 1-based position within the album, for alt text. */
  n: number;
};

export type Album = {
  id: string;
  title: string;
  entry: CollectionEntry<"works">;
  cover: Photo;
  photos: Photo[];
};

const sizes: Record<string, Record<string, number[]>> = imageInfo;

// Album pages are served at `/<album id>/`, next to these.
const reserved = new Set<string>(["works", "about", "404", ...locales]);

let cache: Promise<Album[]> | undefined;

/** Every album, newest `date` first; albums without a date follow, by id. */
export function getAlbums(): Promise<Album[]> {
  cache ??= load();
  return cache;
}

async function load(): Promise<Album[]> {
  const entries = await getCollection("works");
  const albums = entries.map((entry): Album => {
    if (reserved.has(entry.id)) {
      throw new Error(`src/data/works/${entry.id}.md: "${entry.id}" clashes with a page of the same name; rename the file.`);
    }
    const files = sizes[entry.data.base];
    if (!files?.main) {
      throw new Error(
        `src/data/works/${entry.id}.md: src/data/imageInfo.json has no "main" image under "${entry.data.base}".`,
      );
    }
    const title = entry.data.title ?? entry.id;
    const photo = (name: string, n: number): Photo => {
      const [width, height] = files[name];
      return { src: withBase(`${entry.data.base}/${name}`), width, height, album: title, n };
    };
    const names = Object.keys(files).filter((name) => name !== "main");
    return { id: entry.id, title, entry, cover: photo("main", 0), photos: names.map((name, i) => photo(name, i + 1)) };
  });
  return albums.sort((a, b) => {
    const da = a.entry.data.date?.getTime() ?? -Infinity;
    const db = b.entry.data.date?.getTime() ?? -Infinity;
    return db - da || a.id.localeCompare(b.id);
  });
}

export function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
