/* eslint-env jest */

import sandbox from './sandbox';
import { createSandboxEnv } from './sandbox-env';
import callGraphql, { gql } from './call-graphql';
import call from './call-simple';
import auth from './auth';
import subscriptionClient from './subscription-client';

export interface TestGoodies {
  test: typeof it;
  graphql: ReturnType<typeof callGraphql>;
  http: ReturnType<typeof call>;
  subscriptionClient: ReturnType<typeof subscriptionClient>;
  auth: ReturnType<typeof auth>;
  gql: typeof gql;
}

function testWithSandbox(description: string, fn: (args: TestGoodies) => void) {
  let shownEnv = false;
  const workerId = process.env.JEST_WORKER_ID;
  if (typeof workerId === 'undefined') {
    throw new Error(
      'expected Jest worker id to be defined in process.env.JEST_WORKER_ID'
    );
  }
  const [env, config] = createSandboxEnv(Number(workerId));

  // enrich test function with jest test helper functions
  test.only = wrapTestHelper(it.only);
  test.skip = wrapTestHelper(it.skip);
  test.todo = it.todo;
  test.concurrent = wrapTestHelper(it.concurrent);
  test.each = (collection: Array<any>) => wrapTestHelper(it.each(collection));

  const testGoodies = {
    graphql: callGraphql(config),
    http: call(config),
    subscriptionClient: subscriptionClient(config),
    auth: auth(config),
    gql,
    test,
  };

  return describe(description, () => {
    beforeAll(async () => {
      try {
        await sandbox.start(env, config);
      } catch (err) {
        showEnv();
      }
    }, 20000);

    afterAll(async () => {
      await sandbox.stop();
    });

    fn(testGoodies as TestGoodies);
  });

  function test(description: string, fn: () => Promise<any> | void) {
    return it(description, wrap(fn));
  }

<<<<<<< HEAD
  function wrap(fn: (arg?: any) => Promise<any> | void): any {
    return (...args: [firstArg?: any]) => {
      const firstArg = args[0];
      try {
        const ret = firstArg !== undefined ? fn(firstArg) : fn();
=======
  function wrap(
    fn: (_done?: (err?: Error) => void) => Promise<any> | void
  ): any {
    return (...args: [cb?: (err?: Error) => void]) => {
      const callback = args[0] as (err?: Error) => void | undefined;
      try {
        const ret = fn(done);
>>>>>>> backend tests: adds test wrapper that prints sandbox env
        if (ret instanceof Promise) {
          return ret.catch((err) => {
            showEnv();
            throw err;
          });
        }
<<<<<<< HEAD
        return;
      } catch (err) {
        showEnv();
        throw err;
      }
=======
        return ret;
      } catch (err) {
        done(err);
        showEnv();
        throw err;
      }

      function done(err?: Error) {
        if (err) {
          showEnv();
        }
        if (callback) {
          callback(err);
        }
      }
>>>>>>> backend tests: adds test wrapper that prints sandbox env
    };
  }

  function wrapTestHelper(targetFn: (desc: string, fn: () => any) => any) {
    return (desc: string, fn: () => any) => {
      targetFn(desc, wrap(fn));
    };
  }

  function showEnv() {
    if (!shownEnv) {
      shownEnv = true;
      console.log(
        `Printing sandbox environment because an error happened:\n${JSON.stringify(
          env,
          null,
          '\t'
        )}`
      );
    }
  }
}

export default testWithSandbox;
