#!/bin/bash

#finding current playwright version
version=$(npx @playwright/test --version | sed -En 's/.*([0-9]+\.[0-9]+\.[0-9]+).*/\1/p')

#pulling correct docker image
echo "Pulling Docker Image mcr.microsoft.com/playwright:v${version}-focal"
docker run --rm --network host -v $(pwd):/work/ -w /work/ -e DOCKER_ENV_FOR_SNAPSHOTS=1 -it mcr.microsoft.com/playwright:v${version}-focal /bin/bash
