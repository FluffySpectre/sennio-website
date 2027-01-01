describe("Projects", () => {
  it("shows thumbnails without flashing video controls when returning from Last played", () => {
    cy.visitPage("/last-played-games/");
    // Keep the new page in its initial state, before the deferred effects run.
    cy.intercept("GET", "/site.js*", { body: "" });
    cy.contains(".NavLink", "Projects").click();

    cy.get("#verlies video").should("not.be.visible").then(([video]) => {
      cy.wrap(video.parentElement).should("be.visible")
        .and("have.css", "background-image", `url("${video.poster}")`);
    });
  });

  it("shows each project with its details", () => {
    cy.visitPage("/");
    cy.get(".Project").should("have.length.greaterThan", 5);
    cy.get("#ritual-road").within(() => {
      cy.get(".ProjectTitle").should("have.text", "Ritual Road");
      cy.get(".TechTag").should("have.length.at.least", 1);
      cy.get(".ProjectDescription").should("contain", "Ludum Dare 55").and("contain", "collecting runes");
      cy.get(".DownloadButton").should("have.length", 2);
    });
  });

  it("scrolls to a linked project", () => {
    cy.visitPage("/#ritual-road");
    cy.window().its("scrollY").should("be.greaterThan", 500);
  });

  it("plays a preview video only while it is on the screen", () => {
    const isPaused = (paused) => ([video]) => expect(video.paused).to.equal(paused);

    cy.visitPage("/");
    cy.get("#verlies video").should(isPaused(false)).and("be.visible");
    cy.get("#wireworld video").should(isPaused(true)).and(([video]) => {
      expect(video.readyState).to.equal(0); // nothing is loaded yet
    });

    cy.get("#wireworld").scrollIntoView();
    cy.get("#wireworld video").should(isPaused(false));
    cy.get("#verlies video").should(isPaused(true));
  });

  it("moves through the gallery with arrows and dots", () => {
    cy.visitPage("/");
    cy.get("#verlies").within(() => {
      cy.get(".GalleryArrow.Previous").should("not.be.visible");
      cy.get(".GalleryArrow.Next").click();
      cy.get(".GalleryDots button").eq(1).should("have.class", "Selected");
      cy.get("video").should(([video]) => expect(video.paused).to.equal(true));
      cy.get(".GalleryDots button").last().click();
      cy.get(".GalleryDots button").last().should("have.class", "Selected");
      cy.get(".GalleryArrow.Next").should("not.be.visible");
      cy.get(".GalleryArrow.Previous").should("be.visible");
    });
  });

  it("links the play button", () => {
    cy.visitPage("/");
    cy.get("#verlies .PlayButton").should("have.attr", "href", "https://sennio.itch.io/verlies");
  });
});
