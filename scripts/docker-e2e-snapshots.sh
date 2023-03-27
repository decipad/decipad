#!/bin/bash

# BASH error handling:
#   exit on command failure
set -eo pipefail
#   keep track of the last executed command
trap 'LAST_COMMAND=$CURRENT_COMMAND; CURRENT_COMMAND=$BASH_COMMAND' DEBUG
#   on error: print the failed command
trap 'ERROR_CODE=$?; FAILED_COMMAND=$LAST_COMMAND; tput setaf 1; echo "ERROR: command \"$FAILED_COMMAND\" failed with exit code $ERROR_CODE"; put sgr0;' ERR INT TERM


echo "Starting e2e snapshots script ..."


if [[ "$OSTYPE" == "darwin"* ]]; then

  echo "MacOS detected, using docker to generate snapshots ..."

  if [[ -n "$(docker info --format '{{.OperatingSystem}}' | grep 'Docker Desktop')" ]]; then
      echo "Local(MacOS): Docker Desktop found ..."
  else
      echo "Local(MacOS): Docker Desktop not installed ..."

      echo "Local(MacOS): Installing Docker from brew"
      brew install --cask docker
  fi

  echo "Local(MacOS): Opening Docker Desktop ..."
  open -a Docker

  #finding current playwright version
  version=$(npx @playwright/test --version | sed -En 's/.*([0-9]+\.[0-9]+\.[0-9]+).*/\1/p')

  #pulling correct docker image
  echo "Local(MacOS): Pulling Docker Image mcr.microsoft.com/playwright:v${version}-focal ..."
  docker run --rm --network host -v $(pwd):/work/ -w /work/ -it mcr.microsoft.com/playwright:v${version}-focal /bin/bash -c "./scripts/docker-e2e-snapshots-docker.sh"
fi

echo "Generating snapshots for CI ..."

echo "Running yarn to update node packages ..."
yarn

# Don't open playwright html report
PWTEST_SKIP_TEST_OUTPUT=1

export DECI_E2E=1
export REACT_APP_E2E=1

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
npx playwright test --update-snapshots


echo "All done, check snapshots before a commit to make sure there are no regressions ..."

services_teardown
