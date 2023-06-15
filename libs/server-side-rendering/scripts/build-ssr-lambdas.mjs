#!/usr/bin/env node
import { spawn } from 'node:child_process';
/* eslint-disable no-console */
import { join, dirname, resolve as resolvePath, extname } from 'node:path';
// eslint-disable-next-line import/no-extraneous-dependencies
import watch from 'node-watch';
import { cp } from 'node:fs/promises';

const dirName = dirname(new URL(import.meta.url).pathname);

const watchExtensions = new Set(['.js', '.ts', '.tsx', '.jsx']);
const buildPath = '../../dist/server-side-rendering/http/get-n-000notebookid';
const targetPath = '../../apps/backend/src/http/get-n-000notebookid';

const fileWatchFilter = (file) => {
  if (watchExtensions.has(extname(file))) {
    console.log(`change detected on ${file}`);
    return true;
  }
  return false;
};

const buildSSRLambdas = async () => {
  process.chdir(join(dirName, '..'));

  return new Promise((resolve, reject) => {
    console.log('Building server-side rendering lambdas...');
    spawn('../../node_modules/.bin/craco', ['build', '--debug'], {
      encoding: 'utf-8',
      stdio: [process.stdin, process.stdout, process.stderr],
      env: {
        ...process.env,
        CI: undefined,
        BUILD_PATH: buildPath,
      },
    }).once('close', (code) => {
      if (code) {
        reject(new Error(`Build returned error code ${code}`));
      } else {
        cp(`${buildPath}/`, targetPath, {
          recursive: true,
          force: true,
        })
          .then(resolve)
          .catch(reject);
      }
    });
  });
};

(async () => {
  const option = process.argv[2];
  const watching = option === '--watch';
  let building = false;
  let needsBuild = false;
  const dir = resolvePath(join(dirName, '..', '..'));
  console.log(`watching ${dir} for changes`);

  const build = () => {
    if (!building) {
      building = true;
      buildSSRLambdas().finally(() => {
        building = false;
        console.log('Finished building SSR lambdas');
        if (needsBuild) {
          needsBuild = false;
          setTimeout(build, 0);
        }
      });
    } else {
      needsBuild = true;
    }
  };

  if (watching) {
    watch(
      dir,
      { recursive: true, persistent: true, filter: fileWatchFilter },
      () => {
        console.log('change detected');
        build();
      }
    );
  }

  await build();
})();
