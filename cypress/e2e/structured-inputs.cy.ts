describe('Creates a notebook', () => {
  beforeEach(() => {
    cy.visit('http://localhost:3000/playground');
    cy.waitForEditor();
  });

  it('Creates a structured input', () => {
    cy.get('[data-testid="paragraph-content"]').click().slowType('=');

    cy.wait(500); // Wait for the paragraph below to be created

    cy.get('[data-testid="paragraph-content"]').eq(-1).click().slowType('=');

    cy.get('[data-testid="structured-input-code"]')
      .eq(-1)
      .slowType('{ctrl+a}Unnamed1{enter}');

    cy.get('[data-testid="number-result:$100"]').should('have.length', 2);

    cy.get('[data-testid="structured-input-code"]')
      .eq(0)
      .slowType('{ctrl+a}420');

    cy.get('[data-testid="number-result:420"]').should('have.length', 2);

    cy.get(
      '[data-testid="structured-input-code"] [data-slate-leaf="true"] > span'
    )
      .eq(-1)
      .slowType('+ 6');

    cy.get('[data-testid="number-result:420"]').should('have.length', 1);
    cy.get('[data-testid="number-result:426"]').should('have.length', 1);
  });
});
