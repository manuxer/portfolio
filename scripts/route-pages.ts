import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { Plugin } from "vite";
import { pages, SITE_URL, tabTitle } from "../src/data/pages";

interface Page {
  /** The page's address, such as /projects/8. */
  to: string;
  title: string;
  description: string;
  /** The picture in link previews, 1200 × 630. */
  picture: string;
  pictureAlt?: string;
}

interface ProjectPage extends Page {
  /** The project card's image, which the picture is made from. */
  image: string;
  logo: boolean;
}

const HOME_PICTURE = {
  picture: "/share/home.jpg",
  pictureAlt: "I am Manu, product designer. Designing systems that simplify human complexity. Beside it, an illustrated Manu waves.",
};

const sitePages: Page[] = Object.entries(pages).map(([to, page]) => ({
  to,
  title: tabTitle(page.title),
  description: page.description,
  ...HOME_PICTURE,
}));

/** The listed projects, read from projects.ts (which can't be imported here because it imports images). */
async function projectPages(root: string): Promise<ProjectPage[]> {
  const source = await readFile(path.join(root, "src/data/projects.ts"), "utf8");
  const files = new Map([...source.matchAll(/^import (\w+) from "@\/([^?"]+)\?/gm)].map((m) => [m[1], m[2]]));
  const entry =
    /^\s*id: (\d+),\n\s*title: ("(?:[^"\\]|\\.)*"),\n\s*category: .*\n\s*description:\s*("(?:[^"\\]|\\.)*"),\n\s*image: (\w+),(\n\s*logo: true,)?/gm;
  const found = [...source.matchAll(entry)].map(([, id, title, description, image, logo]) => ({
    to: `/projects/${id}`,
    title: tabTitle(JSON.parse(title)),
    description: (JSON.parse(description) as string).replace(/\u00a0/g, " "),
    picture: `/share/project-${id}.jpg`,
    image: path.join(root, "src", files.get(image) ?? ""),
    logo: Boolean(logo),
  }));
  const listed = [...source.matchAll(/^\s*id: \d+,/gm)].length;
  if (found.length === 0 || found.length !== listed) {
    throw new Error(`route-pages: read ${found.length} of ${listed} projects. Has the shape of projects.ts changed?`);
  }
  return found;
}

const text = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** What a page's head says about it to browsers, search engines and link previews. */
function tags({ to, title, description, picture, pictureAlt }: Page): string {
  const meta = (kind: "name" | "property", key: string, value: string) => `<meta ${kind}="${key}" content="${text(value)}" />`;
  return [
    `<title>${text(title)}</title>`,
    meta("name", "description", description),
    `<link rel="canonical" href="${SITE_URL}${to}" />`,
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", "manuxer"),
    meta("property", "og:url", `${SITE_URL}${to}`),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    meta("property", "og:image", `${SITE_URL}${picture}`),
    meta("property", "og:image:width", "1200"),
    meta("property", "og:image:height", "630"),
    ...(pictureAlt ? [meta("property", "og:image:alt", pictureAlt)] : []),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:site", "@manuxer"),
  ].join("\n    ");
}

/** Fills the picture with the project's image, or centers its logo on white. */
async function makePicture({ image, logo }: ProjectPage): Promise<Buffer> {
  const size = { width: 1200, height: 630 };
  const white = "#ffffff";
  const picture = logo
    ? sharp({ create: { ...size, channels: 3, background: white } }).composite([
        { input: await sharp(image).resize({ width: 760, height: 380, fit: "inside" }).png().toBuffer() },
      ])
    : sharp(image).resize({ ...size, fit: "cover" }).flatten({ background: white });
  return picture.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}

/**
 * One HTML file per page. GitHub Pages serves 404.html for unknown paths, which lets deep links like
 * /projects/9 boot the app instead of showing GitHub's error page. That still answers with a 404
 * status, so every known page also gets its own file, as route.html and route/index.html, and returns
 * 200 whichever of the two Pages resolves. Each file carries the page's own title, description and
 * picture for search results and link previews, which don't run the app. A sitemap lists them all.
 *
 * `embed` builds (previews inside another page) get the home page's title and nothing else.
 */
export function routePages({ embed }: { embed: boolean }): Plugin {
  const home = embed ? `<title>${text(sitePages[0].title)}</title>` : tags(sitePages[0]);
  let building = false;
  let root = ".";
  let outDir = "dist";
  return {
    name: "route-pages",
    configResolved(config) {
      building = config.command === "build";
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    transformIndexHtml: (html) => html.replace("<!-- page-tags -->", home),
    async closeBundle() {
      if (!building || embed) return;
      const index = await readFile(path.join(outDir, "index.html"), "utf8");
      if (!index.includes(home)) throw new Error("route-pages: the home page's tags are missing from index.html");
      const projects = await projectPages(root);
      const all = [...sitePages, ...projects];

      await writeFile(path.join(outDir, "404.html"), index);
      for (const page of all.slice(1)) {
        const html = index.replace(home, () => tags(page));
        await mkdir(path.join(outDir, page.to), { recursive: true });
        await writeFile(path.join(outDir, `${page.to}.html`), html);
        await writeFile(path.join(outDir, page.to, "index.html"), html);
      }

      await mkdir(path.join(outDir, "share"), { recursive: true });
      await Promise.all(projects.map(async (page) => writeFile(path.join(outDir, page.picture), await makePicture(page))));

      const urls = all.map((page) => `  <url><loc>${SITE_URL}${page.to}</loc></url>`).join("\n");
      await writeFile(
        path.join(outDir, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      );
    },
  };
}
