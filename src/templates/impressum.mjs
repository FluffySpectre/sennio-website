// The legal notice.

import { html } from "./html.mjs";

export function impressum() {
  return html`
  <div class="TextPage PixelBorder" lang="de">
    <h1>Impressum</h1>

    <p>
      Björn Bosse
      <br>
      Wehlauer Str. 33
      <br>
      28844 Weyhe
    </p>

    <h2>Kontakt</h2>
    <p>
      E-Mail: mail@sennio.de
    </p>
  </div>`;
}
