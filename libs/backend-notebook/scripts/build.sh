#!/bin/bash

set -euo pipefail

# npx esbuild --bundle --target=node18 --platform=node --format=cjs --outdir=build src/actions/index.ts

if [[ -z "${DECI_DOMAIN:-}" ]]; then
    echo "Must provide DECI_DOMAIN in environment"
    exit 1
fi

pwd

ESCAPED_DOMAIN=`printf '%s' "$DECI_DOMAIN" | sed 's/[\/]/\\\\\//g'`
echo $ESCAPED_DOMAIN

TARGET_DIR=../../apps/backend/public/.well-known
mkdir -p $TARGET_DIR

cat public/ai-plugin.json | sed "s/\[DOMAIN\]/$ESCAPED_DOMAIN/g" > ../../apps/backend/public/.well-known/ai-plugin.json
