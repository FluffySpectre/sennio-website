// Runs before the page is shown. Everything else is in src/effects/.
{
  const page = document.documentElement;
  const browserLanguage = /^de\b/i.test(navigator.language) ? "de" : "en";

  // Lets the styles know that JavaScript is available
  page.classList.add("js");

  updateOldProjectLink();
  const newAddress = findOldLink() || findTranslation();
  if (newAddress) {
    page.style.visibility = "hidden"; // do not show the wrong page for a moment
    location.replace(newAddress);
  } else {
    showLoadingScreen();
  }

  // Old links to a project looked like sennio.de/#/projects/verlies. This only
  // changes the part after the #, so the page is not loaded again.
  function updateOldProjectLink() {
    const oldLink = location.hash.match(/^#\/projects\/([a-z0-9-]+)\/?$/);
    if (oldLink) location.replace(`#${oldLink[1]}`);
  }

  // Old links to other pages looked like sennio.de/#/last-played-games
  function findOldLink() {
    const oldLink = location.hash.match(/^#\/([a-z0-9-]+)\/?$/);
    if (!oldLink) return null;
    const home = browserLanguage === "de" ? "/de/" : "/";
    return oldLink[1] === "projects" ? home : `${home}${oldLink[1]}/`;
  }

  // Every page exists in English and German. If this one does not match the
  // language of the browser, this finds the address of the other one.
  function findTranslation() {
    // Pages stored in the Wayback Machine (it defines __wm) stay as they are
    if (page.lang === browserLanguage || typeof __wm !== "undefined") return null;
    const link = document.querySelector(`link[hreflang="${browserLanguage}"]`);
    return link && new URL(link.href).pathname + location.search + location.hash;
  }

  // The loading screen appears once per visit
  function showLoadingScreen() {
    try {
      if (sessionStorage.getItem("loaded")) return;
      sessionStorage.setItem("loaded", "yes");
      page.classList.add("loading");
    } catch {
      // Storage is blocked: just skip the loading screen
    }
  }
}
