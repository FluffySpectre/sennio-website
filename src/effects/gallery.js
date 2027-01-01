// Adds arrows and dots to the image gallery of a project.

for (const gallery of document.querySelectorAll(".ImageGallery")) {
  const track = gallery.querySelector(".GalleryTrack");
  const count = track.children.length;
  if (count < 2) continue;

  let current = 0;

  const goTo = (index) =>
    track.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });

  const addButton = (parent, className, label, onClick) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", onClick);
    parent.append(button);
    return button;
  };

  const { previous: previousLabel, next: nextLabel } = gallery.dataset;
  const previous = addButton(gallery, "DefaultButton GalleryArrow Previous", previousLabel, () => goTo(current - 1));
  const next = addButton(gallery, "DefaultButton GalleryArrow Next", nextLabel, () => goTo(current + 1));
  for (const button of [previous, next]) {
    const arrow = document.createElement("span");
    arrow.className = "PixelIcon LargeArrow";
    button.append(arrow);
  }

  const dotList = document.createElement("div");
  dotList.className = "GalleryDots";
  gallery.append(dotList);
  const dots = [...track.children].map((_, i) =>
    addButton(dotList, "", `${i + 1} / ${count}`, () => goTo(i))
  );

  const update = () => {
    current = Math.round(track.scrollLeft / track.clientWidth);
    previous.hidden = current === 0;
    next.hidden = current === count - 1;
    dots.forEach((dot, i) => dot.classList.toggle("Selected", i === current));
  };

  // Also called when swiping, or when an arrow or dot scrolls the images
  track.addEventListener("scroll", update);
  update();
}
