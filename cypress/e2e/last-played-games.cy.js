const GAMES_URL = "/website-backend/last_played_games.json";

describe("Last played games", () => {
  it("updates the list with the current games", () => {
    cy.intercept("GET", GAMES_URL, { fixture: "last_played_games.json" }).as("games");
    cy.visitPage("/last-played-games/");
    cy.wait("@games");

    cy.get(".GameItem").should("have.length", 2);
    cy.contains("Test Game 1").should("be.visible");
    cy.contains("Test Game 2").should("be.visible");
    cy.get(".GameItem").eq(0).find(".MostPlayedTag").should("exist");
    cy.get(".GameItem").eq(1).find(".MostPlayedTag").should("not.exist");
  });

  it("shows the latest game on the TV, and others after a click", () => {
    cy.intercept("GET", GAMES_URL, { fixture: "last_played_games.json" }).as("games");
    cy.visitPage("/last-played-games/");
    cy.wait("@games");

    cy.get(".GameTitle").should("have.text", "Test Game 1");
    cy.get(".LatestLabel").should("be.visible");
    cy.get(".SteamButton").should("not.be.visible"); // its icon has no Steam id

    cy.contains(".GameItem", "Test Game 2").click().should("have.attr", "aria-pressed", "true");
    cy.get(".GameItem").eq(0).should("have.attr", "aria-pressed", "false");
    cy.get(".GameTitle").should("have.text", "Test Game 2");
    cy.get(".LatestLabel").should("not.be.visible");
    cy.get(".SteamButton")
      .should("be.visible")
      .and("have.attr", "href", "https://store.steampowered.com/app/22300/");
  });

  it("keeps the chosen game when the list is updated", () => {
    // The new list only arrives after the click
    let sendList;
    const chosenIcon = new Promise((resolve) => (sendList = resolve));
    cy.intercept("GET", GAMES_URL, async (request) => {
      const lastPlayedGames = [
        { name: "New Game", imageURL: "/assets/images/empty_tile.png", mostPlayedRecently: false },
        { name: "Chosen Game", imageURL: await chosenIcon, mostPlayedRecently: false },
      ];
      request.reply({ lastPlayedGames });
    }).as("games");

    cy.visitPage("/last-played-games/");
    cy.get(".GameItem").eq(2).click();
    cy.get(".GameItem .Icon").eq(2).then(([icon]) => sendList(icon.getAttribute("src")));
    cy.wait("@games");
    cy.get(".GameItem").should("have.length", 2);
    cy.get(".GameTitle").should("have.text", "Chosen Game");
  });

  it("cycles through the shelf with the TV controls on a phone", () => {
    cy.viewport(375, 667);
    cy.intercept("GET", GAMES_URL, { fixture: "last_played_games.json" }).as("games");
    cy.visitPage("/de/last-played-games/", { language: "de" });
    cy.wait("@games");

    cy.get(".GameCounter").should("have.text", "01 / 2");
    cy.get('button[aria-label="Vorheriges Spiel"]').click();
    cy.get(".GameCounter").should("have.text", "02 / 2");
    cy.get(".GameTitle").should("have.text", "Test Game 2");
    cy.get('.GameItem[aria-pressed="true"]').should("have.length", 1).and("contain", "Test Game 2");
    cy.get(".SteamButton").should("be.visible");

    cy.get('button[aria-label="Nächstes Spiel"]').click();
    cy.get(".GameTitle").should("have.text", "Test Game 1");
    cy.get(".LatestLabel").should("be.visible");
    cy.get(".SteamButton").should("not.be.visible");
  });

  it("hides the channel controls for a single game", () => {
    const game = { name: "One game", imageURL: "/assets/images/empty_tile.png" };
    cy.intercept("GET", GAMES_URL, { body: { lastPlayedGames: [game] } }).as("games");
    cy.visitPage("/last-played-games/");
    cy.wait("@games");
    cy.get(".GameTitle").should("have.text", game.name);
    cy.get(".GameControls").should("not.be.visible");
  });

  it("keeps the games from the page if the update fails", () => {
    cy.intercept("GET", GAMES_URL, { statusCode: 500 }).as("games");
    cy.visitPage("/last-played-games/");
    cy.wait("@games");
    cy.get(".GameItem").should("have.length.at.least", 1);
  });
});
