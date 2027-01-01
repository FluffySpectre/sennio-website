# Website for sennio.de

The website for my personal projects.

![alt text](public/assets/projects/homeofsennio/homeofsennio_thumb.webp?raw=true "HomeOfSennio")

## Commands

| Command | What it does |
|---|---|
| `npm start` | Shows the site on http://localhost:3000 and rebuilds it after each change |
| `npm run build` | Writes the finished site into `build/` |
| `npm run check` | Looks for broken links and missing content in `build/` |
| `npm run test:e2e` | Runs the browser tests (needs `npm install` once) |

## Where to find things

```
src/
  content/      all texts: projects, English and German translations
  templates/    the HTML of the pages; layout.mjs is the frame around all of them
  styles/       CSS, one file per part of the site
  effects/      browser scripts, one file per effect
  pages.mjs     the list of all pages
  projects.mjs  works out the id and files of each project
  head.js       runs first on every page: language, old links, loading screen
public/         images, videos and server settings, copied as they are
scripts/        build, preview and check
backend/        fetches the last played games on the server (PHP)
```

The build fills the templates with the content and writes each page once in
English (`/...`) and once in German (`/de/...`). Visitors automatically get the
language of their browser (see `src/head.js`).

## How to ...

### Configure the Steam backend

Copy `backend/.env.example` to `backend/.env` and fill in `STEAM_API_KEY` and
your numeric SteamID64 in `STEAM_ID`. Set `MIN_RECENT_PLAYTIME` to a nonnegative
number of whole minutes. With the default of 30, a game needs more than 30
minutes in the last two weeks to join the shelf or qualify for a star.

The backend is deployed separately from the static site. Keep `.env` beside
`fetch_steam_data.php` on the server and out of Git. Deploy `backend/.htaccess`
with it and make sure the web server blocks HTTP access to `.env`.

### Add a project

1. Add an entry to `src/content/projects.json`. The order there is the order on the home page.
   `size` is `large` (a row of its own), `medium` (two in a row) or `small` (three
   in a row). `color` is the background: a dark one that fits the images, so that
   white text stays readable.
   A link like `sennio.de/#ritual-road` leads directly to a project.
2. Put its files into `public/assets/projects/<name>/`, where `<name>` is the project
   name in lower case with only a-z, 0-9 and hyphens (`Ritual Road` becomes `ritualroad`):

| File | Needed | Size |
|---|---|---|
| `<name>_thumb.webp` | always | 1024x640 |
| `<name>_1.webp`, `<name>_2.webp`, ... | as many as `"images"` says | 1024x640 |
| `<name>_512x320.mp4` and `<name>_1280x800.mp4` | if `"hasPreview"` is `true` | as named |

`play`, `images` and `downloads` can be left out.

### Change or add a text

Edit `src/content/en.json` and `src/content/de.json`. Templates use them as `t`, for
example `${t.menu.projects}`. Both files need the same entries.

### Add a page

1. Create a template in `src/templates/`. `not-found.mjs` is a short example.
2. Add an entry to the list in `src/pages.mjs`.
3. To show it in the menu, add a `navLink` in `src/templates/layout.mjs`.

### Add a style or an effect

Create a new file in `src/styles/` or `src/effects/`. All files there are used
automatically, in alphabetical order. Effects run on every page, so first check
whether the element you need exists.

