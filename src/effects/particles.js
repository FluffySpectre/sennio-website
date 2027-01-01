// Small squares that slowly drift through the background.

const FRAMES_PER_SECOND = 30;
const PIXELS_PER_PARTICLE = 6400; // lower = more particles
const MAX_PARTICLES = 300;
const MAX_SPEED = 0.2;
const MAX_OPACITY = 0.3;

const canvas = document.createElement("canvas");
canvas.style.cssText = "position: fixed; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none";
document.body.prepend(canvas);
const context = canvas.getContext("2d");

const random = (min, max) => min + Math.random() * (max - min);

let width, height;
let particles = [];

function createParticle() {
  const angle = random(0, Math.PI * 2);
  const speed = random(0, MAX_SPEED);
  return {
    x: random(0, width),
    y: random(0, height),
    speedX: Math.cos(angle) * speed,
    speedY: Math.sin(angle) * speed,
    size: random(2, 5),
    opacity: random(0, MAX_OPACITY),
    // Half of the particles slowly fade in and out
    fade: Math.random() < 0.5 ? 0.005 : 0,
  };
}

function resize() {
  const scale = Math.min(window.devicePixelRatio || 1, 1.5);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * scale;
  canvas.height = height * scale;
  context.scale(scale, scale);

  // Keep the existing particles, only add or remove some if needed
  const count = Math.min(Math.ceil((width * height) / PIXELS_PER_PARTICLE), MAX_PARTICLES);
  particles.length = Math.min(particles.length, count);
  while (particles.length < count) particles.push(createParticle());
}

function move(particle) {
  particle.x += particle.speedX;
  particle.y += particle.speedY;
  particle.opacity += particle.fade;
  if (particle.opacity <= 0 || particle.opacity >= MAX_OPACITY) particle.fade *= -1;

  const { x, y, size } = particle;
  const isOutside = x < -size || x > width + size || y < -size || y > height + size;
  if (isOutside) Object.assign(particle, createParticle());
}

function draw({ x, y, size, opacity }) {
  context.fillStyle = `rgba(255, 255, 255, ${Math.max(0, opacity)})`;
  context.fillRect(x - size / 2, y - size / 2, size, size);
}

// The browser pauses this by itself while the tab is hidden
let lastFrame = 0;
function animate(time) {
  requestAnimationFrame(animate);
  if (time - lastFrame < 1000 / FRAMES_PER_SECOND) return;
  lastFrame = time;

  context.clearRect(0, 0, width, height);
  particles.forEach(move);
  particles.forEach(draw);
}

resize();
window.addEventListener("resize", resize);
requestAnimationFrame(animate);
