import { parsePrototype, type ParsedPrototype } from "./runtime";
import "./fonts.css";

const loaders = import.meta.glob<string>("./prototypes/*.dc.html", { query: "?raw", import: "default" });

const cache = new Map<string, Promise<ParsedPrototype>>();

export function loadPrototype(file: string) {
  let pending = cache.get(file);
  if (!pending) {
    const load = loaders[`./prototypes/${file}`];
    if (!load) throw new Error(`Unknown prototype: ${file}`);
    pending = load().then(parsePrototype);
    cache.set(file, pending);
  }
  return pending;
}

/** Fetches the typefaces of these prototypes. Settles even if one of them can't be fetched. */
export function loadTypefaces(files: string[]) {
  return Promise.allSettled(
    files.map(async (file) => {
      const { fonts } = await loadPrototype(file);
      await Promise.all(fonts.map(({ face, text }) => document.fonts.load(face, text)));
    }),
  );
}
