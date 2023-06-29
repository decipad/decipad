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
//
// declare global {
//   namespace Cypress {
//     interface Chainable {
//       login(email: string, password: string): Chainable<void>
//       drag(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       dismiss(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       visit(originalFn: CommandOriginalFn, url: string, options: Partial<VisitOptions>): Chainable<Element>
//     }
//   }
// }

declare global {
  namespace Cypress {
    interface Chainable {
      login(user: 'test'): Chainable<string>;
      setFeatureFlags(flags: Record<string, boolean>): Chainable<void>;
      blockGraphqlRequests(): Chainable<void>;
    }
  }
}

// TODO: move this to a config
const TEST_USER_SECRET = '8VZFow-238xbFlfKJewgmPLdwIqEPhQvpb7voaWmeI';
const TEST_USER_EMAIL = 'test@decipad.com';

Cypress.Commands.add('login', (user) => {
  if (user !== 'test') {
    throw new Error(`Unknown user: ${user}`);
  }

  const loginUrl = `/api/auth/${TEST_USER_SECRET}?email=${TEST_USER_EMAIL}`;

  cy.visit(loginUrl);

  cy.url().should('match', /\/w\//);

  // set localstorage flag deciFeatureFlags { ONBOARDING_ACCOUNT_SETUP: false }
  // so that the onboarding modal doesn't show up

  // return { email: TEST_USER_EMAIL };
});

Cypress.Commands.add('setFeatureFlags', (flags) => {
  cy.window().then((win) => {
    win.localStorage.setItem('deciFeatureFlags', JSON.stringify(flags));
  });
  cy.reload();
});

Cypress.Commands.add('blockGraphqlRequests', () => {
  cy.intercept('POST', '/graphql', (req) => {
    req.destroy();
  });
});

export {};
