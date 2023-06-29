describe('template spec', () => {
  before(() => {
    cy.login('test');
    cy.blockGraphqlRequests();
    cy.setFeatureFlags({
      ONBOARDING_ACCOUNT_SETUP: false,
      WORKSPACE_PREMIUM_FEATURES: true,
    });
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
