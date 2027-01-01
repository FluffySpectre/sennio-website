// Plays the preview video of a project while it is on the screen. Visitors who
// prefer less motion get the normal video controls instead.

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target: video, isIntersecting } of entries) {
      if (isIntersecting) {
        video.play().catch(() => {}); // fails if it is paused again quickly
      } else {
        video.pause();
      }
    }
  }, { threshold: 0.85 });

  for (const video of document.querySelectorAll(".ImageGallery video")) {
    video.controls = false;
    video.addEventListener("playing", () => video.classList.add("Started"), { once: true });
    observer.observe(video);
  }
}
