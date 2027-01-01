// Local preview. Run it with: npm start
//
// Builds the site, shows it on http://localhost:3000 and rebuilds it whenever
// a file in src/ or public/ changes (reload the page to see the change).
//
//   node scripts/serve.mjs --run "some command"
// builds and serves the site only while the command runs. The tests use this.

import { spawn, spawnSync } from "node:child_process";
import { createReadStream, statSync, watch } from "node:fs";
import { createServer } from "node:http";
import { extname, join, sep } from "node:path";

const PORT = 3000;
const LIVE_SITE = "https://sennio.de";
const ROOT = join(import.meta.dirname, "..");
const BUILD = join(ROOT, "build");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
};

const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, "http://localhost");

    // The list of games and their icons only exist on the live site
    if (pathname.startsWith("/website-backend/")) {
      const live = await fetch(LIVE_SITE + pathname);
      response.writeHead(live.status, { "Content-Type": live.headers.get("content-type") });
      return response.end(Buffer.from(await live.arrayBuffer()));
    }

    let file = join(BUILD, decodeURIComponent(pathname));
    if (isFolder(file) && !pathname.endsWith("/")) {
      response.writeHead(301, { Location: `${pathname}/` });
      return response.end();
    }
    if (isFolder(file)) file = join(file, "index.html");

    if (!file.startsWith(BUILD + sep) || !isFile(file)) {
      sendFile(request, response, join(BUILD, "404.html"), 404);
    } else {
      sendFile(request, response, file, 200);
    }
  } catch (error) {
    response.writeHead(500);
    response.end(error.message);
  }
});

function sendFile(request, response, file, status) {
  const size = statSync(file).size;
  const headers = {
    "Content-Type": TYPES[extname(file)] || "application/octet-stream",
    "Cache-Control": "no-cache",
    "Accept-Ranges": "bytes",
  };

  // Browsers load videos in parts ("Range: bytes=0-1000")
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range || "");
  if (range && Number(range[1]) < size) {
    const start = Number(range[1]);
    const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
    headers["Content-Length"] = end - start + 1;
    response.writeHead(206, headers);
    return createReadStream(file, { start, end }).pipe(response);
  }

  headers["Content-Length"] = size;
  response.writeHead(status, headers);
  createReadStream(file).pipe(response);
}

const stats = (file) => statSync(file, { throwIfNoEntry: false });
const isFolder = (file) => stats(file)?.isDirectory() ?? false;
const isFile = (file) => stats(file)?.isFile() ?? false;

function build() {
  const script = join(import.meta.dirname, "build.mjs");
  return spawnSync(process.execPath, [script], { stdio: "inherit" }).status === 0;
}

function rebuildOnChanges() {
  let timer;
  for (const folder of ["src", "public"]) {
    watch(join(ROOT, folder), { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(build, 200); // wait until all files are saved
    });
  }
}

if (!build()) process.exit(1);

server.on("error", (error) => {
  if (error.code !== "EADDRINUSE") throw error;
  console.error(`Port ${PORT} is already in use. Is the preview running in another window?`);
  process.exit(1);
});

server.listen(PORT, "localhost", () => {
  console.log(`Preview: http://localhost:${PORT}`);

  const runIndex = process.argv.indexOf("--run");
  if (runIndex === -1) {
    rebuildOnChanges();
  } else {
    const command = process.argv[runIndex + 1];
    const child = spawn(command, { shell: true, stdio: "inherit", cwd: ROOT });
    child.on("exit", (code) => process.exit(code ?? 1));
  }
});
