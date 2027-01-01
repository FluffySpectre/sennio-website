describe("Languages", () => {
  it("shows English pages in an English browser", () => {
    cy.visitPage("/", { language: "en-US" });
    cy.get("html").should("have.attr", "lang", "en");
    cy.contains("Projects").should("be.visible");
    cy.contains("More projects on GitHub").should("be.visible");
  });

  it("shows German pages in a German browser", () => {
    cy.visitPage("/", { language: "de-DE" });
    cy.url().should("match", /\/de\/$/);
    cy.contains("Projekte").should("be.visible");
    cy.contains("Weitere Projekte bei GitHub").should("be.visible");
  });

  it("shows English pages for all other languages", () => {
    cy.visitPage("/", { language: "fr-FR" });
    cy.get("html").should("have.attr", "lang", "en");
  });

  it("translates shared links to the language of the visitor", () => {
    cy.visitPage("/#verlies", { language: "de" });
    cy.url().should("include", "/de/#verlies");
    cy.contains("Ein kleines Roguelike").should("be.visible");
  });

  it("translates shared German links to English", () => {
    cy.visitPage("/de/#ritual-road", { language: "en-GB" });
    cy.url().should("equal", `${Cypress.config("baseUrl")}/#ritual-road`);
    cy.get("html").should("have.attr", "lang", "en");
  });

  it("keeps the language when opening other pages", () => {
    cy.visitPage("/de/", { language: "de" });
    cy.contains("Zuletzt gespielt").click();
    cy.url().should("include", "/de/last-played-games/");
    cy.contains("Projekte").click();
    cy.url().should("match", /\/de\/$/);
  });

  it("does not forward the 404 page, which only exists once", () => {
    cy.visitPage("/404.html", { language: "de" });
    cy.get("h1").should("have.text", "Page not found");
    cy.url().should("include", "/404.html");
  });
});
