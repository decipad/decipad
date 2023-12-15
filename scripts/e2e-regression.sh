#!/bin/bash

set -euo pipefail

export DECI_E2E=1
export REACT_APP_E2E=1

services_setup

echo "running E2E tests and snapshots..."
cd apps/e2e
if [ -n "${CI:-}" ]; then
  npx playwright test --project=regression --repeat-each 1 --retries 3
  npx playwright merge-reports --reporter github /home/runner/actions-runner/_work/decipad/decipad/blob-report
  npx playwright merge-reports --reporter html /home/runner/actions-runner/_work/decipad/decipad/blob-report
  
else
  npx playwright test $@
fi

services_teardown
