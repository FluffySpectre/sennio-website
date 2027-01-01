// Opens a page like a visitor would. Options:
//   language       language of the browser, English by default
//   loadingScreen  true = show the loading screen, which is skipped by default
Cypress.Commands.add("visitPage", (path, { language = "en-US", loadingScreen = false } = {}) => {
  setBrowserLanguage(language);
  cy.visit(path, {
    onBeforeLoad: (win) => {
      expect(win.navigator.language).to.equal(language);
      if (!loadingScreen) win.sessionStorage.setItem("loaded", "yes");
    },
  });
});

// Uses the developer tools of the browser, so it also applies after redirects
function setBrowserLanguage(language) {
  cy.wrap(null, { log: false }).then(() =>
    Cypress.automation("remote:debugger:protocol", {
      command: "Emulation.setUserAgentOverride",
      params: { userAgent: navigator.userAgent, acceptLanguage: language },
    })
  );
}
