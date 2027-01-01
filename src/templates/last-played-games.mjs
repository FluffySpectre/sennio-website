// The recently played games, as cartridges on a shelf. The selected one is
// shown on the TV above it.
//
// The list is written into the page when the site is built.
// src/effects/last-played-games.js then updates it in the browser, using the
// <template> below, so the markup of a game only exists here.

import { html, raw } from "./html.mjs";

export function lastPlayedGames({ t, games }) {
  const latest = games[0];

  return html`
  <div class="LastPlayedGamesPage">
    <section class="GameTV PixelBorder" style="${iconStyle(latest)}">
      <div class="GameScreen PixelBorder">
        <img class="GameScreenIcon" src="${latest.imageURL}" alt="">
        <div class="GameInfo" aria-live="polite" aria-atomic="true">
          <p class="LatestLabel"><span class="PixelIcon PixelArrow" aria-hidden="true"></span>${t.games.latest}</p>
          <h1 class="GameTitle">${latest.name}</h1>
          <a class="SteamButton" href="${steamURL(latest)}" target="_blank" rel="noreferrer"${steamURL(latest) ? "" : raw(" hidden")}>${t.games.steam}<span class="PixelIcon SteamIcon" aria-hidden="true"></span></a>
        </div>
      </div>
      <div class="GameControls" hidden>
        <button type="button" class="DefaultButton PreviousGame" aria-label="${t.games.previous}">
          <span class="PixelIcon LargeArrow"></span>
        </button>
        <span class="GameCounter"></span>
        <button type="button" class="DefaultButton NextGame" aria-label="${t.games.next}">
          <span class="PixelIcon LargeArrow"></span>
        </button>
      </div>
    </section>
    <div class="GamesListContainer">${games.map((game, i) => gameItem(game, t, i === 0))}</div>
    <template id="game-item">${gameItem({ name: "", imageURL: "", mostPlayedRecently: true }, t)}</template>
  </div>`;
}

function gameItem(game, t, selected = false) {
  return html`
      <button class="GameItem PixelBorder" type="button" aria-pressed="${selected}" style="${iconStyle(game)}">
        <img class="Icon" src="${game.imageURL}" alt="">
        <span class="GameName">${game.name}</span>
        ${game.mostPlayedRecently ? html`<img class="MostPlayedTag" src="/assets/images/star.gif" alt="${t.games.mostPlayed}" title="${t.games.mostPlayed}">` : ""}
      </button>`;
}

// The styles use the icon to color the cartridge
const iconStyle = (game) => `--icon: url("${game.imageURL}")`;

// The icons are named after the Steam id of the game
function steamURL(game) {
  const id = game.imageURL.match(/(\d+)\.jpg$/)?.[1];
  return id ? `https://store.steampowered.com/app/${id}/` : "";
}
