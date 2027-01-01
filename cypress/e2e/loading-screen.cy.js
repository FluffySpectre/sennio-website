describe("Loading screen", () => {
  // The animation may already have finished when a language redirect settles.
  // Its final frame stays applied, so the browser still reports its timing.
  function checkIntro() {
    cy.get(".LoadingScreen").should(([screen]) => {
      const [fade] = screen.getAnimations();
      expect(fade.animationName).to.equal("loading-screen-end");
      expect(fade.effect.getComputedTiming().endTime).to.equal(1000);
    });
    cy.get(".LoadingScreen", { timeout: 2000 }).should("not.be.visible");
  }

  it("appears on the first page and ends by itself", () => {
    cy.visitPage("/", { loadingScreen: true });
    cy.get(".LoadingScreen").should("be.visible");
    checkIntro();
  });

  it("also appears if the visitor is first sent to the German page", () => {
    cy.visitPage("/", { language: "de-DE", loadingScreen: true });
    cy.url().should("include", "/de/");
    checkIntro();
  });

  it("does not appear again on the next page", () => {
    cy.visitPage("/", { loadingScreen: true });
    cy.get(".LoadingScreen", { timeout: 2000 }).should("not.be.visible");
    cy.get(".NavBar").contains("Last played").click();
    cy.url().should("include", "/last-played-games/");
    cy.get(".LoadingScreen").should("not.be.visible");
  });
});
