# Vite Migration

Our previous setup used CRA (Create React App) and Craco (Webpack config injector), to get our frontend to run. We migrated to Vite to have further control over our application, and have a much improved developer experience.

# Small Explanation of Vite

(Vite)[https://vitejs.dev/]

## Development Time

Vite acts as a file server and uses ESM that are natively supported by every browser (if you open the network tab in your browser, you'll it being server with a few thousand files). This means that everytime you make a change in a file, only that file needs to be served again. This means Vite doesn't bundle anything during dev time, making it incredible fast.

## Preview/Build Time

You can also run the application in preview mode (which is the way the app is served to users). You can do this by running `yarn nx preview frontend`. This will bundle the app, and serve it.

This is also how the E2E tests are ran in CI, as this best represents the actual application being served to the user.

## Quirks with workers

We use LiveConnection workers to get results from other notebooks. Vite didn't play so nice to automatically bundling these workers (It might do with some tinkering), so I wrote a small script which uses (esbuild)[https://esbuild.github.io/] to bundle the two parts to these workers. See `apps/frontend/build-worker.mjs`.

The nice thing is, as soon as you rebuild, vite will serve the rebuilt worker to you. We also run this right before starting Vite, so hopefully you shouldn't need to think about this part.
