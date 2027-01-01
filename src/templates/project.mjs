// One project in the list on the home page: images, text and buttons. Its size
// and color come from projects.json, see src/styles/project.css.
// Its id makes links like sennio.de/#ritual-road work.

import { html } from "./html.mjs";

export function projectEntry({ t, lang, project }) {
  return html`
    <article class="Project PixelBorder ${project.size}" id="${project.slug}" style="--project-color: ${project.color}">
      ${gallery(project, t)}
      <div class="ProjectInfo">
        <h2 class="ProjectTitle">${project.name}</h2>
        <p class="ProjectDescription">${project.description[lang]}</p>

        <div class="TechTags">
          ${project.techTags.map((tag) => html`<span class="TechTag">${tag}</span>`)}
        </div>

        <div class="ProjectLinks">
          ${project.play ? html`
          <a class="DefaultButton PlayButton" href="${project.play}" target="_blank" rel="noopener">
            <span class="PixelIcon PixelArrow" aria-hidden="true"></span>
            ${t.project.play}
          </a>` : ""}
          ${(project.downloads || []).map((download) => html`
          <a class="DefaultButton DownloadButton notranslate" href="${download.link}" target="_blank" rel="noopener noreferrer">
            ${download.platform === "Sourcecode" ? "" : html`
            <span class="PixelIcon DownloadIcon" role="img" aria-label="${t.project.download}"></span>`}
            ${download.platform}
          </a>`)}
        </div>
      </div>
    </article>`;
}

// Order: preview video (or the thumbnail if there is none), then the numbered
// images. The arrows and dots are added by src/effects/gallery.js.
function gallery(project, t) {
  const thumbnail = `${project.files}_thumb.webp`;
  const images = project.hasPreview ? [] : [thumbnail];
  for (let i = 1; i <= (project.images || 0); i++) {
    images.push(`${project.files}_${i}.webp`);
  }

  return html`
      <div class="ImageGallery" data-previous="${t.project.previousImage}" data-next="${t.project.nextImage}">
        <div class="GalleryTrack">
          ${project.hasPreview ? video(project, thumbnail) : ""}
          ${images.map((image, i) => html`
          <img class="GalleryItem" src="${image}" alt="${project.name} ${i + 1}" loading="lazy">`)}
        </div>
      </div>`;
}

// Nothing but the thumbnail is loaded until src/effects/project-videos.js plays
// the video. The large file is only for wide, high-resolution screens. The
// controls are for visitors without JavaScript.
function video(project, thumbnail) {
  return html`
          <div class="GalleryItem Preview" style="background-image: url('${thumbnail}')">
            <video poster="${thumbnail}" aria-label="${project.name}" preload="none" controls loop muted playsinline>
              <source src="${project.files}_1280x800.mp4" type="video/mp4" media="(min-width: 900px) and (min-resolution: 1.5dppx)">
              <source src="${project.files}_512x320.mp4" type="video/mp4">
            </video>
          </div>`;
}
