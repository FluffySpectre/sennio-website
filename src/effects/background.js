// A mosaic of dark tiles behind the page that slowly brighten and dim.

const FRAMES_PER_SECOND = 15;
const PIXEL = 2; // everything is drawn in steps of 2px, like the pixel font
const TILE = 24; // in these steps, including the gap of one step
const SPEED = 0.14;
const GREY = "#c2cfeb";
const GREY_OPACITY = 0.055;
const CORAL = "#e76e55"; // a few tiles have the accent color
const CORAL_OPACITY = 0.13;

const canvas = document.createElement("canvas");
canvas.setAttribute("aria-hidden", "true");
canvas.style.cssText = "position: fixed; top: 0; left: 0; z-index: -1; pointer-events: none; image-rendering: pixelated";
document.body.prepend(canvas);
const context = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let elapsed = 40; // in seconds, starts in the middle of the movement

function resize() {
  canvas.width = Math.ceil(document.documentElement.clientWidth / PIXEL);
  canvas.height = Math.ceil(window.innerHeight / PIXEL);
  canvas.style.width = `${canvas.width * PIXEL}px`;
  canvas.style.height = `${canvas.height * PIXEL}px`;
  draw();
}

/** How bright a tile is, from 0 to 1. Overlapping waves create slow, uneven patches. */
function brightness(col, row) {
  const x = col * 0.55;
  const y = row * 0.55;
  const time = elapsed * SPEED;
  const waves = Math.sin(x + time) + Math.sin(y * 1.3 - time * 0.7)
    + Math.sin((x + y) * 0.7 + time * 0.5) + Math.sin((x - y) * 1.1 - time * 0.4);
  // Cut off the lower part, so that some areas stay completely dark
  return Math.min(1, Math.max(0, ((waves + 4) / 8) * 2.4 - 0.9));
}

/** Picks about 3% of the tiles, always the same ones. */
function isCoral(col, row) {
  const value = Math.sin((col * 31 + row * 57) * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value) > 0.97;
}

function draw() {
  const { width, height } = canvas;
  context.clearRect(0, 0, width, height);
  const left = Math.floor((width / 2) % TILE) - TILE;
  for (let col = 0; left + col * TILE < width; col++) {
    for (let row = 0; row * TILE < height; row++) {
      const coral = isCoral(col, row);
      context.fillStyle = coral ? CORAL : GREY;
      context.globalAlpha = brightness(col, row) * (coral ? CORAL_OPACITY : GREY_OPACITY);
      context.fillRect(left + col * TILE, row * TILE, TILE - 1, TILE - 1);
    }
  }
}

// The browser pauses this by itself while the tab is hidden
let frame;
let lastFrame = 0;
function animate(time) {
  frame = requestAnimationFrame(animate);
  if (time - lastFrame < 1000 / FRAMES_PER_SECOND - 2) return;
  elapsed += Math.min(time - lastFrame, 200) / 1000;
  lastFrame = time;
  draw();
}

function updateMotion() {
  cancelAnimationFrame(frame);
  if (!reducedMotion.matches) frame = requestAnimationFrame(animate);
}

resize();
updateMotion();
window.addEventListener("resize", resize);
reducedMotion.addEventListener("change", updateMotion);
