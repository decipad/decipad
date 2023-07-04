describe('template spec', () => {
  before(() => {
    cy.visit('/');
    cy.blockGraphqlRequests();

    // cy.restoreIndexedDB();
    // cy.restoreLocalStorage();
    // cy.login('test');
    cy.setFeatureFlags({
      ONBOARDING_ACCOUNT_SETUP: false,
      WORKSPACE_PREMIUM_FEATURES: true,
    });
    // cy.goOffline();
    console.log('before snapshotIndexedDB');
    // cy.snapshotIndexedDB();
    // cy.snapshotLocalStorage();
    cy.restoreLocalStorage();
    cy.restoreIndexedDB();
    // cy.blockGraphqlRequests();
  });

  it('shows a paywall when adding new members', () => {
    // Upgrade button should lead to Stripe
    cy.get('a:contains("Manage members")').click();
    cy.get('[role="dialog"] a:contains("Upgrade to Pro")')
      .should('exist')
      .should('have.attr', 'href')
      .should('contain', 'stripe.com');

    // Close the dialog
    cy.get('[aria-label="Close"]').click({ force: true });
    cy.get('[role="dialog"]').should('not.exist');
  });
});
