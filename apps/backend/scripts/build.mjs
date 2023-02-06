#!/usr/bin/env node
/* eslint-disable no-underscore-dangle */
import { join, dirname } from 'path';
import { promisify } from 'util';
import { exec } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const lambdasRequiringInstall = ['post-api-pads-000padid-images'];

const installLambdaDependencies = async () => {
  const dir = process.cwd();

  for (const lambda of lambdasRequiringInstall) {
    process.chdir(join(__dirname, '..', 'src', 'http', lambda));
    // eslint-disable-next-line no-await-in-loop
    await promisify(exec)('yarn');
  }
  process.chdir(dir);
};

(async () => {
  await installLambdaDependencies();
})();
