#!/bin/bash

set -euo pipefail

echo "Building storybook..."
mkdir -p apps/backend/public
npm run build:storybook
cp -rT dist/storybook/ui/. apps/backend/public/.storybook

echo "Building frontend..."
npm run build:frontend
cp -r dist/apps/client/exported/. apps/backend/public

echo "Building the backend..."
npm run build:backend

echo "Deploying \"$DEPLOY_NAME\"...";
cd apps/backend
./node_modules/.bin/arc deploy --prune --no-hydrate --name "$DEPLOY_NAME"
