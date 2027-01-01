// The avatar on the home page blinks from time to time and reacts to the mouse.

const avatar = document.querySelector(".Avatar");

if (avatar) {
  const faces = {};
  for (const name of ["normal", "blink", "grin", "shocked"]) {
    faces[name] = new Image(); // loads the image, so it can appear instantly
    faces[name].src = `/assets/images/avatar-${name}.png`;
  }

  let currentFace = "normal";

  function show(name) {
    avatar.src = faces[name].src;
  }

  function setFace(name) {
    currentFace = name;
    show(name);
  }

  function blink() {
    if (currentFace === "normal") {
      show("blink");
      setTimeout(() => show(currentFace), 200);
    }
    setTimeout(blink, 2000 + Math.random() * 4000);
  }

  avatar.addEventListener("mouseenter", () => setFace("grin"));
  avatar.addEventListener("mouseleave", () => setFace("normal"));
  avatar.addEventListener("mousedown", () => setFace("shocked"));
  avatar.addEventListener("mouseup", () => setFace("grin"));
  setTimeout(blink, 2000);
}
