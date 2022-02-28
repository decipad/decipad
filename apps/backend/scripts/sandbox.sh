#!/bin/bash

set -euo pipefail

cd ../..
npm run build:backend
cd apps/backend
NEXTAUTH_URL=http://localhost:4200 ARC_LOCAL=1 ../../node_modules/.bin/sandbox
