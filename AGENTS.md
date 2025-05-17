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

## PR Testing
- After opening a pull request, you can test the deployed instance at
  `https://{{PR_NUMBER}}.decipadstaging.com`.
- Log in with the email `openai@n1n.co`.
- Watch the logs for a URL like:
  `https://{{PR_NUMBER}}.decipadstaging.com/api/auth/callback/email?callbackUrl=https%3A%2F%2F{{PR_NUMBER}}.decipadstaging.com%2Fn%2Fwelcome&token=...&email=openai%40n1n.co`.
- Visit that link to complete authentication and start testing.

