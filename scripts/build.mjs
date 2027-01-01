// Builds the whole website into build/. Run it with: npm run build
//
// It uses nothing but Node.js itself, so there is nothing to install or update.

import { createHash } from "node:crypto";
import { constants, rmSync } from "node:fs";
import { cp, mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { layout } from "../src/templates/layout.mjs";
import { pages, redirects } from "../src/pages.mjs";
import { projects } from "../src/projects.mjs";

const ORIGIN = "https://sennio.de";
const GAMES_URL = `${ORIGIN}/website-backend/last_played_games.json`;
const LANGUAGES = [
  { code: "en", prefix: "" },
  { code: "de", prefix: "/de" },
];

process.chdir(join(import.meta.dirname, ".."));

// Everything is written into a temporary folder, which replaces build/ at the
// end. This way build/ is never half finished, even if two builds overlap.
const OUTPUT = `.build-${process.pid}`;
process.on("exit", () => rmSync(OUTPUT, { recursive: true, force: true }));

// 1. Start with a copy of public/ (images, videos, icons, .htaccess ...)
await cp("public", OUTPUT, { recursive: true, mode: constants.COPYFILE_FICLONE });

// 2. Combine the browser scripts. The hash changes whenever the script does,
//    so visitors never get an outdated copy from their cache.
//    The { } around each file keep its variables separate from the others.
const effects = await combine("src/effects", ".js", (code) => `{\n${code}}\n`);
const script = `"use strict";\n${effects}`;
const hash = createHash("sha256").update(script).digest("hex").slice(0, 8);
await write("/site.js", script);

// 3. Write every page in every language
const site = {
  origin: ORIGIN,
  languages: LANGUAGES,
  version: (await readJson("package.json")).version,
  css: await combine("src/styles", ".css"),
  headScript: await readFile("src/head.js", "utf8"),
  scriptUrl: `/site.js?v=${hash}`,
};
const games = await loadGames();
const sitemap = [];

for (const { code: lang, prefix } of LANGUAGES) {
  const t = await readJson(`src/content/${lang}.json`);
  const url = (path) => prefix + path;

  for (const page of pages({ t, lang, url, projects, games })) {
    if (page.englishOnly && lang !== "en") continue;
    const translated = !page.englishOnly;
    await write(url(page.path), layout({ ...page, t, lang, url, translated }, site));
    if (!page.noindex) sitemap.push(ORIGIN + url(page.path));
  }

  for (const [from, to] of Object.entries(redirects)) {
    await write(url(from), redirectPage(url(to)));
  }
}

await write("/sitemap.xml", sitemapXml(sitemap));

// 4. Replace the previous build
await rm("build", { recursive: true, force: true });
await rename(OUTPUT, "build");
console.log(`Built ${sitemap.length} listed pages into build/`);

// ---------------------------------------------------------------------------

/** Gets the current games from the live site, or the saved list if that fails. */
async function loadGames() {
  try {
    const response = await fetch(GAMES_URL, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { lastPlayedGames } = await response.json();
    if (!lastPlayedGames?.length) throw new Error("the list is empty");
    return lastPlayedGames;
  } catch (error) {
    console.warn(`Using the saved list of games (${error.message})`);
    return (await readJson("src/content/last-played-games.json")).lastPlayedGames;
  }
}

/** Joins all files of a folder in alphabetical order. */
async function combine(folder, extension, wrap = (text) => text) {
  const names = (await readdir(folder)).filter((n) => n.endsWith(extension)).sort();
  const texts = await Promise.all(names.map((n) => readFile(join(folder, n), "utf8")));
  return texts.map(wrap).join("\n");
}

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

/** Writes a file of the site. Addresses ending in "/" become an index.html. */
async function write(path, content) {
  const file = join(OUTPUT, path.endsWith("/") ? `${path}index.html` : path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, String(content));
}

function redirectPage(target) {
  return `<!DOCTYPE html>
<meta charset="utf-8">
<title>Home of Sennio</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${ORIGIN}${target}">
<meta http-equiv="refresh" content="0; url=${target}">
<a href="${target}">${ORIGIN}${target}</a>
`;
}

function sitemapXml(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>
`;
}
