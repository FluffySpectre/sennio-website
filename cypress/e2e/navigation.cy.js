describe("Navigation", () => {
  it("opens the last played games", () => {
    cy.visitPage("/");
    cy.contains("Last played").click();
    cy.url().should("include", "/last-played-games/");
    cy.get(".GamesListContainer").should("be.visible");
  });

  it("leads back to the home page with the site name", () => {
    cy.visitPage("/last-played-games/");
    cy.get(".Avatar").should("not.exist");
    cy.get(".TitleText").should("have.text", "Sennio_").click();
    cy.url().should("equal", `${Cypress.config("baseUrl")}/`);
    cy.get("h1").should("have.text", "Hey, I'm Björn");
  });

  it("opens the legal notice", () => {
    cy.visitPage("/");
    cy.get(".Footer").contains("Legal Notice").click();
    cy.url().should("include", "/impressum/");
    cy.get("h1").should("contain", "Impressum");
  });

  it("links to GitHub and itch.io in a new tab", () => {
    cy.visitPage("/");
    cy.get(".header-link").eq(0)
      .should("have.attr", "href", "https://github.com/FluffySpectre")
      .and("have.attr", "target", "_blank");
    cy.get(".header-link").eq(1)
      .should("have.attr", "href", "https://sennio.itch.io")
      .and("have.attr", "target", "_blank");
  });

  it("forwards addresses of the old website", () => {
    const home = Cypress.config("baseUrl") + "/";
    cy.visitPage("/#/projects/verlies");
    cy.url().should("equal", `${home}#verlies`);
    cy.get("#verlies").should("be.visible");
  });

  it("forwards old addresses of the project list", () => {
    const home = Cypress.config("baseUrl") + "/";
    cy.visitPage("/#/projects");
    cy.url().should("equal", home);
    cy.visitPage("/projects/");
    cy.url().should("equal", home);
  });

  it("scrolls to the project of an old link", () => {
    cy.visitPage("/#/projects/ritual-road");
    cy.window().its("scrollY").should("be.greaterThan", 500);
    cy.get("#ritual-road").then(([project]) => {
      expect(project.getBoundingClientRect().top).to.be.within(64, 200); // below the header
    });
  });

  it("forwards addresses of the old website to German pages", () => {
    cy.visitPage("/#/projects/verlies", { language: "de" });
    cy.url().should("equal", `${Cypress.config("baseUrl")}/de/#verlies`);
    cy.visitPage("/#/last-played-games", { language: "de" });
    cy.url().should("equal", `${Cypress.config("baseUrl")}/de/last-played-games/`);
  });
});
