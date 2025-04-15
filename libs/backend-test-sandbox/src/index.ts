/* eslint-env jest */
/* eslint-disable no-shadow */
/* eslint-disable no-console */
/* eslint-disable no-use-before-define */
// eslint-disable-next-line import/no-extraneous-dependencies
import type { beforeAll } from 'vitest';
// eslint-disable-next-line import/no-extraneous-dependencies
import { it, describe, afterAll } from 'vitest';
import stringify from 'json-stringify-safe';
import sandbox from './sandbox';
import type { Env } from './sandbox-env';
import { createSandboxEnv } from './sandbox-env';
import callGraphql, { gql } from './call-graphql';
import call from './call-simple';
import auth from './auth';
import { websocketURL } from './websocket-url';
import { createWebsocket } from './websocket';

export type { AuthReturnValue } from './auth';

interface DoneCallback {
  (...args: unknown[]): unknown;
  fail(error?: string | { message: string }): unknown;
}
type ProvidesCallback =
  | ((cb: DoneCallback) => void | undefined)
  | (() => Promise<unknown>);

export interface TestContext {
  test: typeof it;
  beforeAll: typeof beforeAll;
  graphql: ReturnType<typeof callGraphql>;
  http: ReturnType<typeof call>;
  websocketURL: () => string;
  websocket: (docId: string, token: string) => WebSocket;
  auth: ReturnType<typeof auth>;
  gql: typeof gql;
}

function cleanse(env: Env): Env {
  const { AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, ...rest } = env;
  const cleansed: Env = {
    ...rest,
  };
  if (AWS_ACCESS_KEY_ID) {
    cleansed.AWS_ACCESS_KEY_ID = '***REDACTED***';
  }
  if (AWS_SECRET_ACCESS_KEY) {
    cleansed.AWS_SECRET_ACCESS_KEY = '***REDACTED***';
  }
  return cleansed;
}

export function testWithSandbox(
  description: string,
  spec: (ctx: TestContext) => void
): void {
  let shownEnv = false;
  let env: Env;

  const sandboxStartedPromise: Promise<void> = new Promise((resolve) => {
    const workerId = process.env.VITEST_WORKER_ID;
    if (workerId === null) {
      throw new Error(
        'expected Vitest worker id to be defined in process.env.VITEST_WORKER_ID'
      );
    }
    createSandboxEnv(Number(workerId)).then((sandboxEnv) => {
      [env] = sandboxEnv;
      const [, config] = sandboxEnv;

      testContext.graphql = callGraphql(config);
      testContext.http = call(config);
      testContext.auth = auth(config);
      testContext.websocketURL = () => websocketURL(config);
      testContext.websocket = (token: string) => createWebsocket(config, token);

      sandbox.start(env, config).then(resolve);
    });
  });

  const testContext: TestContext = {
    test: getTestFunction(),
    gql,
  } as TestContext;

  describe.todo.sequential(description, () => {
    it('starts sandbox', () => sandboxStartedPromise, 20e3);
    describe.sequential('inside sandbox', () => {
      afterAll(() => sandbox.stop() as Promise<void>);

      spec(testContext as TestContext);
    });
  });

  function wrap(
    fn: (arg?: unknown) => void | Promise<unknown>
  ): (arg?: unknown) => Promise<unknown> {
    return async (...args: [firstArg?: unknown]) => {
      const firstArg = args[0];
      await sandboxStartedPromise;
      try {
        return firstArg !== undefined ? await fn(firstArg) : await fn();
      } catch (err) {
        console.error(err);
        showEnv();
        throw err;
      }
    };
  }

  function wrapTestHelper(
    targetFn: (name: string, fn?: ProvidesCallback, timeout?: number) => unknown
  ) {
    return (desc: string, fn: () => void | Promise<unknown>) => {
      targetFn(desc, wrap(fn));
    };
  }

  function showEnv() {
    if (!shownEnv) {
      shownEnv = true;
      console.log(
        `Printing sandbox environment because an error happened:\n${stringify(
          cleanse(env),
          null,
          '\t'
        )}`
      );
    }
  }

  function getTestFunction() {
    const testFn = function testFn(
      description: string,
      fn: () => Promise<unknown> | void,
      testTimeout = 10e3
    ) {
      return it(description, wrap(fn), testTimeout + 10e3);
    };
    testFn.only = wrapTestHelper(it.only);
    testFn.skip = wrapTestHelper(it.skip);
    testFn.todo = it.todo;
    testFn.concurrent = wrapTestHelper(it.concurrent);
    testFn.each = (collection: Array<unknown>) =>
      wrapTestHelper(it.each(collection) as DoneCallback);
    return testFn as typeof it;
  }
}
