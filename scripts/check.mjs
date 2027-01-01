// Checks the finished site in build/. Run it with: npm run check
//
// It reads the plain HTML files, the same way a crawler without JavaScript
// does, and makes sure that all content is there and no link is broken.

import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { projects } from "../src/projects.mjs";
import { html } from "../src/templates/html.mjs";

process.chdir(join(import.meta.dirname, ".."));

// These exist on the web server, but not in this repository
const ONLY_ON_SERVER = ["/website-backend/", "/games/", "/web/js-ants/", "/web/wireworld/"];

const problems = [];
const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
const escape = (text) => String(html`${text}`);

// Every link, image and video must lead to an existing file
const files = (await readdir("build", { recursive: true })).filter(
  (file) => file.endsWith(".html") && !file.startsWith("web")
);
for (const file of files) {
  const page = await readFile(join("build", file), "utf8");
  for (const [, address] of page.matchAll(/ (?:href|src|poster)="(\/[^"]*)"/g)) {
    const path = address.split(/[?#]/)[0];
    if (ONLY_ON_SERVER.some((start) => path.startsWith(start))) continue;
    if (!existsSync(join("build", path.endsWith("/") ? `${path}index.html` : path))) {
      problems.push(`${file}: broken link ${address}`);
    }
  }
}

// Every project must be complete on the home page, in both languages
for (const [lang, folder] of [["en", "build"], ["de", "build/de"]]) {
  const home = await readFile(join(folder, "index.html"), "utf8");
  for (const project of projects) {
    const start = home.indexOf(` id="${project.slug}"`);
    const entry = start < 0 ? "" : home.slice(start, home.indexOf("</article>", start));

    const expected = [
      project.name,
      project.description[lang],
      ...project.techTags,
      ...(project.downloads || []).map((download) => download.link),
      ...(project.play ? [project.play] : []),
    ];
    for (const text of expected) {
      if (!entry.includes(escape(text))) problems.push(`${folder}: ${project.name}: missing "${text}"`);
    }
  }
}

// Both languages need the same texts
const keys = (value, name = "") =>
  typeof value === "object"
    ? Object.entries(value).flatMap(([key, v]) => keys(v, `${name}.${key}`))
    : [name];
const en = keys(await readJson("src/content/en.json"));
const de = keys(await readJson("src/content/de.json"));
for (const key of en) if (!de.includes(key)) problems.push(`de.json: missing ${key}`);
for (const key of de) if (!en.includes(key)) problems.push(`en.json: missing ${key}`);

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s) found`);
  process.exit(1);
}
console.log(`Checked ${files.length} pages: everything is fine`);
