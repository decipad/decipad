# Authentication and Authorization

## Authentication

Even though we don't use next, we use [`next-auth`](https://next-auth.js.org) for authentication.

This code for authentication is contained in the [`libs/lambdas/src/auth-flow`](../libs/lambdas/src/auth-flow/).

## JWT

For authentication tokens we use [JWT](https://jwt.io/), which is not only consumed in the `/api/session` end-point, but also on our GraphQL server implementation by injecting the user into the GraphQL context (see [`libs/graphqlserver/src/context.ts`](../libs/graphqlserver/src/context.ts)).
