// The list of all pages. To add a page, write a template and add an entry here.
//
// Each entry has:
//   path         address without the language, e.g. "/impressum/"
//   title        shown in the browser tab (null = only the site name)
//   description  shown by search engines
//   content      the HTML from a template
// and optionally:
//   mobileTitle  shown in the header on small screens, if it differs from title
//   noindex      true = ask search engines not to list the page
//   englishOnly  true = the page is only built once, in English

import { projectList } from "./templates/project-list.mjs";
import { lastPlayedGames } from "./templates/last-played-games.mjs";
import { impressum } from "./templates/impressum.mjs";
import { notFound } from "./templates/not-found.mjs";

/**
 * @param t         texts of the current language (src/content/en.json or de.json)
 * @param lang      "en" or "de"
 * @param url       turns a path into a link in the current language:
 *                  url("/impressum/") is "/de/impressum/" on German pages
 * @param projects  the list from src/projects.mjs
 * @param games     the last played games
 */
export function pages({ t, lang, url, projects, games }) {
  return [
    {
      path: "/",
      title: null,
      mobileTitle: t.menu.projects,
      description: t.siteDescription,
      content: projectList({ t, lang, projects }),
    },

    {
      path: "/last-played-games/",
      title: t.menu.lastPlayedGames,
      description: t.lastPlayedGamesDescription,
      content: lastPlayedGames({ t, games }),
    },

    {
      path: "/impressum/",
      title: t.menu.impressum,
      description: t.menu.impressum,
      noindex: true,
      content: impressum(),
    },

    {
      path: "/404.html",
      title: t.notFound.title,
      description: t.notFound.text,
      noindex: true,
      englishOnly: true,
      content: notFound({ t, url }),
    },
  ];
}

// Old addresses that should lead somewhere else.
export const redirects = {
  "/projects/": "/",
};
