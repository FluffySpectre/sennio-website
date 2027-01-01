// Pages must be complete without JavaScript, so that crawlers like the Wayback
// Machine can store them. cy.request() loads only the plain HTML.

describe("Static HTML", () => {
  it("contains the projects in both languages", () => {
    cy.request("/").its("body")
      .should("include", 'id="verlies"')
      .and("include", "A small roguelike for Palm OS");
    cy.request("/de/").its("body")
      .should("include", 'id="verlies"')
      .and("include", "Ein kleines Roguelike für Palm OS");
  });

  it("contains the details, images, videos and links of a project", () => {
    cy.request("/").its("body")
      .should("include", "written in C.")
      .and("include", "/assets/projects/verlies/verlies_512x320.mp4")
      .and("include", "/assets/projects/verlies/verlies_1.webp")
      .and("include", "https://sennio.itch.io/verlies");
  });

  it("contains the last played games", () => {
    cy.request("/last-played-games/").its("body").should("include", 'class="GameName"');
  });

  it("lists the pages in the sitemap, except the legal notice", () => {
    cy.request("/sitemap.xml").its("body")
      .should("include", "https://sennio.de/de/last-played-games/")
      .and("not.include", "impressum");
  });

  it("answers unknown addresses with a 404 page", () => {
    cy.request({ url: "/nothing-here", failOnStatusCode: false }).then((response) => {
      expect(response.status).to.equal(404);
      expect(response.body).to.include("Page not found");
    });
  });
});
