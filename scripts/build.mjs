#!/usr/bin/env node

import { defaultEnv } from '../libs/config/src/default.mjs';
import { globby } from 'globby';
import esbuild from 'esbuild';

const envVarNames = [
  'JWT_SIGNING_PRIVATE_KEY',
  'NEXTAUTH_URL',
  'NEXT_PUBLIC_ANALYTICS_WRITE_KEY',
  'NEXT_PUBLIC_HOTJAR_SITE_ID',
  'GITHUB_CLIENT_ID',
  'GITHUB_CLIENT_SECRET',
  'JWT_SECRET',
  'SENTRY_DSN',
  'SENTRY_ENVIRONMENT',
  'DECI_SES_ACCESS_KEY_ID',
  'DECI_SES_SECRET_ACCESS_KEY',
  'DECI_INVITE_EXPIRATION_SECONDS',
  'DECI_KEY_VALIDATION_EXPIRATION_SECONDS',
  'DECI_FROM_EMAIL_ADDRESS',
  'DECI_APP_URL_BASE',
  'DECI_S3_ENDPOINT',
  'DECI_S3_ACCESS_KEY_ID',
  'DECI_S3_SECRET_ACCESS_KEY',
  'DECI_S3_PADS_BUCKET',
  'DECI_S3_ATTACHMENTS_BUCKET',
  'DECI_GOOGLESHEETS_API_KEY',
  'DECI_GOOGLESHEETS_CLIENT_ID',
  'DECI_GOOGLESHEETS_CLIENT_SECRET',
  'DISCORD_PUBLIC_KEY',
  'DISCORD_APP_ID',
  'NODE_OPTIONS',
];

function getEnvVar(name) {
  return process.env[name] || defaultEnv(name);
}

function getEnv() {
  return envVarNames.reduce((map, varName) => {
    map[varName] = getEnvVar(varName);
    return map;
  }, {});
}

function printEnv(env) {
  for (const key of Object.keys(env)) {
    console.log(`${key} = ${JSON.stringify(env[key])}`);
  }
}

function getWatch() {
  return {
    onRebuild(error, result) {
      if (error) {
        console.error('Watch build failed:', error);
      } else {
        console.log('Watch build succeeded:', result);
      }
    },
  };
}

function envVarDefines(env) {
  const defines = {};
  for (const key of Object.keys(env)) {
    defines[`process.env.${key}`] = JSON.stringify(env[key] || '');
  }
  return defines;
}

const env = getEnv();
console.log('Env vars:\n');
printEnv(env);
console.log('');

(async () => {
  const watch = process.env.WATCH ? getWatch() : false;
  const buildOptions = {
    bundle: true,
    entryPoints: await globby([
      'libs/lambdas/src/http/*/index.ts',
      'libs/lambdas/src/http/*/index.js',
      'libs/lambdas/src/queues/*/index.ts',
      'libs/lambdas/src/ws/*/index.ts',
    ]),
    target: 'node14',
    platform: 'node',
    format: 'cjs',
    external: ['aws-sdk', '@vue/compiler-sfc'],
    legalComments: 'none',
    sourcemap: true,
    outdir: 'apps/backend/src',
    keepNames: true,
    define: envVarDefines(env),
    minify: !!process.env.MINIFY,
    watch,
  };

  console.log('esbuild options: ', buildOptions);
  console.log('');

  const result = await esbuild.build(buildOptions);
  console.log('Built successfully', result);
  if (watch) {
    console.log('Now watching for changes...');
  }
})();
