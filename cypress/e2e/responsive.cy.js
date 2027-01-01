describe("Responsive design", () => {
  it("shows the full header on desktop", () => {
    cy.viewport(1280, 800);
    cy.visitPage("/");
    cy.get(".TitleText").should("be.visible");
    cy.get(".NavBar").should("be.visible");
    cy.get(".HamburgerMenu").should("not.be.visible");
  });

  for (const [name, width, height] of [["tablet", 768, 1024], ["mobile", 375, 667]]) {
    it(`shows the small header on ${name}`, () => {
      cy.viewport(width, height);
      cy.visitPage("/");
      cy.get(".HamburgerMenu").should("be.visible");
      cy.get(".PageTitleMobile").should("be.visible");
      cy.get(".TitleText").should("not.be.visible");
      cy.get(".NavBar").should("not.be.visible");
      cy.get(".Project").first().should("be.visible");
    });

    it(`shows the greeting on ${name}`, () => {
      cy.viewport(width, height);
      cy.visitPage("/");
      cy.get(".Intro .Avatar").should("be.visible");
      cy.get("h1").should("be.visible").and("have.text", "Hey, I'm Björn");
    });

    it(`does not scroll sideways on ${name}`, () => {
      cy.viewport(width, height);
      cy.visitPage("/");
      cy.document().then(({ documentElement: page }) => {
        expect(page.scrollWidth).to.be.at.most(page.clientWidth);
      });
    });
  }
});
