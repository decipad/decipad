# Repository Guidelines for Codex

## Environment
- Use Node.js v18 or later.
- Install dependencies with `yarn install` if `package.json` changes.

## Verification Steps
Run the following before committing any change:

```bash
yarn lint
yarn typecheck
yarn test
```

These commands lint the codebase, run TypeScript checks, and execute the test suite.

## Formatting
- Format modified files with Prettier using `yarn format`.

## Commit Messages
- Use clear commit messages describing what was changed and why.

