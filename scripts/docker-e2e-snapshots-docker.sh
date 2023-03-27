#!/bin/bash

# Don't open playwright html report inside docker
PWTEST_SKIP_TEST_OUTPUT=1


echo "Running yarn to update node packages ..."
yarn


# install nvm
echo "Docker(Ubuntu): Installing nvm ..."
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.35.3/install.sh | bash

#start using nm
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"  # This loads nvm
[ -s "$NVM_DIR/bash_completion" ] && \. "$NVM_DIR/bash_completion"  # This loads nvm bash_completion

source ~/.bashrc

echo "Docker(Ubuntu): Updating Ubunto and installing missing packages ..."
apt-get update && apt-get install build-essential -y

# uses correct node version
if [[ -f .nvmrc ]]; then
  echo "Docker(Ubuntu): Use correct node version ..."
  nvm use > /dev/null
fi

if [[ -f .nvmrc ]]; then
  NODE_VERSION=$(cat .nvmrc)
else
  echo "Error: .nvmrc file not found in project directory"
  exit 1
fi

echo "Docker(Ubuntu): Check if the required version of Node.js is already installed ..."
if nvm list $NODE_VERSION | grep -q "$NODE_VERSION"; then
  # If the required version is already installed, use it
  nvm use $NODE_VERSION
else
  # If the required version is not installed, install it and use it
  nvm install $NODE_VERSION
  nvm use $NODE_VERSION
fi

echo "Docker(Ubuntu): installing nx ..."
#npm install -g nx
#npm install -g @nrwl/cli

echo "Docker(Ubuntu): Checking/installing missing browsers ..."
npx playwright install

export DECI_E2E=1
export REACT_APP_E2E=1

# Load our local nx binary into the PATH, and the lib to start up the services
. scripts/lib/services.sh

  trap "services_teardown" EXIT

  echo " ⌛ ~ starting backend... ~ "
  npx nx serve backend &
  SERVICE_PIDS="${SERVICE_PIDS} ${!}"

  echo " ⌛ ~ starting frontend... ~ "
  npx nx serve frontend &
  SERVICE_PIDS="${SERVICE_PIDS} ${!}"

  services_wait localhost:3333
  services_wait localhost:3000

echo "Docker(Ubuntu): Generating snapshots for CI ..."
cd apps/e2e
npx playwright test --update-snapshots

services_teardown

#open console to exit only the docker image
echo "Docker(Ubuntu): Exiting Docker ..."

exit
