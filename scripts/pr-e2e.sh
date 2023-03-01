#!/bin/bash

set -euo pipefail

export DECI_E2E=1
export REACT_APP_E2E=1

echo "running E2E tests and snapshots..."
cd apps/e2e
if [ -n "${CI:-}" ]; then
  npx percy exec -- npx playwright test --retries=3 $@
else
  npx playwright test --retries=3 $@
fi
