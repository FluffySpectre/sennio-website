// The page already contains the games from when the site was built.
// This replaces them with the current list. If that fails, they simply stay.
// Choose a game with a cartridge or the channel buttons on the TV.

const list = document.querySelector(".GamesListContainer");
const template = document.querySelector("#game-item");
const tv = document.querySelector(".GameTV");
let chosenIcon = null; // the game the visitor has chosen, if any

const iconOf = (item) => item.querySelector(".Icon").getAttribute("src");

function createItem(game) {
  const item = template.content.firstElementChild.cloneNode(true);
  item.style.setProperty("--icon", `url("${game.imageURL}")`);
  item.querySelector(".Icon").src = game.imageURL;
  item.querySelector(".GameName").textContent = game.name;
  if (!game.mostPlayedRecently) item.querySelector(".MostPlayedTag").remove();
  return item;
}

async function updateGames() {
  const response = await fetch("/website-backend/last_played_games.json");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const { lastPlayedGames } = await response.json();
  if (lastPlayedGames.length > 0) {
    const focused = list.querySelector(":focus");
    list.replaceChildren(...lastPlayedGames.map(createItem));
    // Show the latest game, except if the visitor was faster and chose another
    const items = [...list.children];
    showOnTV(items.find((item) => iconOf(item) === chosenIcon) || items[0]);
    if (focused) {
      const icon = iconOf(focused);
      items.find((item) => iconOf(item) === icon)?.focus({ preventScroll: true });
    }
  }
}

function updateControls(item) {
  const number = [...list.children].indexOf(item) + 1;
  const total = list.childElementCount;
  tv.querySelector(".GameControls").hidden = total < 2;
  tv.querySelector(".GameCounter").textContent = `${String(number).padStart(2, "0")} / ${total}`;
}

function showOnTV(item) {
  const icon = iconOf(item);
  const steamId = icon.match(/(\d+)\.jpg$/)?.[1]; // the icons are named after it

  for (const other of list.children) other.setAttribute("aria-pressed", other === item);
  updateControls(item);
  tv.style.setProperty("--icon", `url("${icon}")`);
  tv.querySelector(".GameScreenIcon").src = icon;
  tv.querySelector(".GameTitle").textContent = item.querySelector(".GameName").textContent;
  tv.querySelector(".LatestLabel").hidden = item !== list.firstElementChild;
  tv.querySelector(".SteamButton").hidden = !steamId;
  tv.querySelector(".SteamButton").href = steamId ? `https://store.steampowered.com/app/${steamId}/` : "";
}

function chooseGame(item) {
  chosenIcon = iconOf(item);
  showOnTV(item);

  // Restarts the animation of the screen
  tv.classList.remove("Switching");
  void tv.offsetWidth;
  tv.classList.add("Switching");

  if (tv.getBoundingClientRect().top < document.querySelector(".Header").offsetHeight) {
    tv.scrollIntoView();
    // Keep keyboard focus in view when jumping up from a lower shelf.
    if (list.contains(document.activeElement)) {
      tv.querySelector(".SteamButton:not([hidden]), .NextGame").focus({ preventScroll: true });
    }
  }
}

if (list) {
  const selected = () => list.querySelector('[aria-pressed="true"]');
  updateControls(selected());
  tv.querySelector(".PreviousGame").addEventListener("click", () => {
    chooseGame(selected().previousElementSibling || list.lastElementChild);
  });
  tv.querySelector(".NextGame").addEventListener("click", () => {
    chooseGame(selected().nextElementSibling || list.firstElementChild);
  });
  list.addEventListener("click", (event) => {
    const item = event.target.closest(".GameItem");
    if (item) chooseGame(item);
  });
  updateGames().catch((error) => console.log("Could not update the games:", error.message));
}
