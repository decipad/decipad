#!/bin/bash

set -euo pipefai

cd ../..
npm run build:backend
cd apps/backend
./node_modules/.bin/sandbox