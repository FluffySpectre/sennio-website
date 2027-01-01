// Shown by the web server for unknown addresses (see public/.htaccess).

import { html } from "./html.mjs";

export function notFound({ t, url }) {
  return html`
  <div class="TextPage PixelBorder">
    <h1>${t.notFound.title}</h1>
    <p>${t.notFound.text}</p>
    <p><a href="${url("/")}">${t.notFound.link}</a></p>
  </div>`;
}
