// Loads the projects and works out the id and files of each one from its name.
//
//   "Ritual Road"  ->  slug   ritual-road  (sennio.de/#ritual-road)
//                      files  /assets/projects/ritualroad/ritualroad
//                             (plus _thumb.webp, _1.webp, _512x320.mp4 ...)

import { readFile } from "node:fs/promises";

const file = new URL("content/projects.json", import.meta.url);

export const projects = JSON.parse(await readFile(file, "utf8")).map((project) => {
  const name = project.name.toLowerCase();
  const slug = name.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const folder = name.replace(/[^a-z0-9-]/g, "");
  return {
    ...project,
    slug,
    files: `/assets/projects/${folder}/${folder}`,
  };
});
