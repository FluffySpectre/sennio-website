describe("Mobile menu", () => {
  beforeEach(() => {
    cy.viewport(375, 667);
    cy.visitPage("/");
  });

  it("opens and closes with the menu button", () => {
    cy.get(".NavBar").should("not.be.visible");
    cy.get(".HamburgerMenu").click();
    cy.get(".NavBar").should("be.visible");
    cy.get(".NavBar").should("have.css", "flex-direction", "column");
    cy.get(".HamburgerMenu").click();
    cy.get(".NavBar").should("not.be.visible");
  });

  it("is closed again after opening a page", () => {
    cy.get(".HamburgerMenu").click();
    cy.get(".NavBar").contains("Last played").click();
    cy.url().should("include", "/last-played-games/");
    cy.get(".NavBar").should("not.be.visible");
  });
});
