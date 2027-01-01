// The home page: a greeting and a list with one entry per project, see project.mjs.

import { html } from "./html.mjs";
import { projectEntry } from "./project.mjs";

export function projectList({ t, lang, projects }) {
  return html`<section class="Intro">
    <img class="Avatar" src="/assets/images/avatar-normal.png" alt="">
    <div>
      <h1 class="IntroTitle">${t.greeting} <span class="IntroName">Björn</span></h1>
      <p class="IntroText">${t.siteDescription}</p>
    </div>
  </section>

  <div class="ProjectList">
    ${projects.map((project) => projectEntry({ t, lang, project }))}

    <a class="MoreProjects PixelBorder" href="https://github.com/FluffySpectre" target="_blank" rel="noreferrer">
      <img class="PixelIcon" src="/assets/images/github-icon.svg" alt="">
      <span>${t.githubLink}</span>
    </a>
  </div>`;
}
