/// <reference types="cypress" />
// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

Cypress.Commands.add(
  'slowType',
  { prevSubject: 'element' },
  (subject, text) => {
    cy.wait(100);
    cy.wrap(subject).type(text, { delay: 100 });
  }
);

Cypress.Commands.add('waitForEditor', () => {
  cy.get('[data-testid="paragraph-content"]', { timeout: 50_000 }).should(
    'exist'
  );

  // Wait for the editor to be ready. If we go too fast, slate will crash.
  cy.wait(500);
});

Cypress.Commands.overwrite('get', (originalFn, selector, options) => {
  cy.window({ log: false }).its('editorReadyForTests').should('equal', true);

  return originalFn(selector, options);
});

// TODO: Select the text in content editable and clear.
// Cypress.Commands.overwrite('clear')

export {};

/* eslint-disable @typescript-eslint/no-namespace */
declare global {
  namespace Cypress {
    interface Chainable {
      // drag(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
      slowType(subject: string): Chainable<Element>;
      waitForEditor(): Chainable;
    }
  }
}
