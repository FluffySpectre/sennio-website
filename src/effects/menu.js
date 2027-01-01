// Opens and closes the menu on small screens.

const menu = document.querySelector(".NavBar");
const button = document.querySelector(".HamburgerMenu");

button.addEventListener("click", () => {
  const hidden = menu.classList.toggle("Hide");
  button.setAttribute("aria-expanded", String(!hidden));
});
