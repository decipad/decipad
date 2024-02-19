#!/bin/bash

set -euo pipefail

. scripts/lib/services.sh

echo "running E2E tests and snapshots..."
cd apps/e2e
if [ -n "${CI:-}" ]; then
  npx percy exec --parallel -- playwright test --shard=$1/$2 --project=chromium

else
  npx playwright test $@
fi

services_teardown
