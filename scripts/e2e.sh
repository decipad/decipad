#!/bin/bash

set -euo pipefail

export DECI_E2E=1

# Load our local nx binary into the PATH, and the lib to start up the services
export PATH="${PATH}:${PWD}/node_modules/.bin"
. scripts/lib/services.sh


if services_check "localhost:3333"; then
  echo "Detected a server already running on port 3333. Exiting."
  exit 1
fi

if services_check "localhost:3000"; then
  echo "Detected a server already running on port 3000. Exiting."
  exit 1
fi

services_setup

cd apps/e2e

npx playwright test --retries=3

if [[ -z "${CI:-}" ]]; then
  echo "Percy is not taking snapshots because the CI env var is not defined."
else
  echo "Taking snapshots..."
  npx percy exec -- npx playwright test --retries=1
fi
