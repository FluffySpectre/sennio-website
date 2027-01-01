// The frame around every page: <head>, header, menu and footer.

import { html, raw } from "./html.mjs";

/**
 * @param page  one entry from src/pages.mjs
 * @param site  things shared by all pages (see "site" in scripts/build.mjs)
 */
export function layout(page, site) {
  const { t, lang, url } = page;
  const title = page.title ? `${page.title} – ${t.siteName}` : t.siteName;

  return html`<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${page.description}">
  ${page.noindex ? html`<meta name="robots" content="noindex">` : ""}

  <link rel="canonical" href="${site.origin}${url(page.path)}">
  ${!page.translated ? "" : site.languages.map((l) => html`
  <link rel="alternate" hreflang="${l.code}" href="${site.origin}${l.prefix}${page.path}">`)}

  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${page.description}">
  <meta property="og:image" content="${site.origin}/android-chrome-512x512.png">

  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#343434">
  <link rel="manifest" href="/manifest.json">
  <meta name="msapplication-TileColor" content="#da532c">
  <meta name="theme-color" content="#000000">

  <link rel="preload" href="/assets/fonts/font.woff2" as="font" type="font/woff2" crossorigin>
  <style>${raw(site.css)}</style>
  <script>${raw(site.headScript)}</script>
  <script src="${site.scriptUrl}" defer></script>
</head>
<body>
  <div class="LoadingScreen" aria-hidden="true">
    <div class="ScanLines"></div>
    <div class="ProgressBarContainer PixelBorder"><div class="ProgressBar"></div></div>
  </div>

  ${header(page)}

  <main class="PagesContainer">${page.content}</main>

  <footer class="Footer">
    <div>v${site.version}</div>
    &nbsp; - &nbsp;
    ${navLink(page, "/impressum/", t.menu.impressum)}
  </footer>
</body>
</html>
`;
}

function header(page) {
  const { t } = page;

  return html`<header class="Header">
    <div class="header-slot start">
      <button class="DefaultButton HamburgerMenu" type="button" aria-label="${t.menu.open}" aria-controls="menu" aria-expanded="false">
        <img class="PixelIcon" src="/assets/images/menu.svg" alt="">
      </button>
      <a class="TitleText" href="${page.url("/")}">${t.siteName}<span class="TitleCursor" aria-hidden="true">_</span></a>
    </div>
    <div class="header-slot middle">
      <nav class="NavBar Hide" id="menu">
        ${navLink(page, "/", t.menu.projects)}
        ${navLink(page, "/last-played-games/", t.menu.lastPlayedGames)}
      </nav>
      <span class="PageTitleMobile">${page.mobileTitle || page.title}</span>
    </div>
    <div class="header-slot end">
      <a class="DefaultButton header-link" href="https://github.com/FluffySpectre" target="_blank" rel="noreferrer">
        <img class="PixelIcon" src="/assets/images/github-icon.svg" alt="GitHub">
      </a>
      <a class="DefaultButton header-link" href="https://sennio.itch.io" target="_blank" rel="noreferrer">
        <img class="PixelIcon" src="/assets/images/itch-icon.svg" alt="itch.io">
      </a>
    </div>
  </header>`;
}

function navLink(page, path, label) {
  const active = page.path === path;
  return html`<a class="NavLink${active ? " Active" : ""}" href="${page.url(path)}">${label}</a>`;
}
