/* eslint-env jest */

import sandbox from './sandbox';
import { timeout } from '../utils/timeout';
import { createSandboxEnv } from './sandbox-env';
import callGraphql, { gql } from './call-graphql';
import call from './call-simple';
import auth from './auth';
import subscriptionClient from './subscription-client';

export interface TestGoodies {
  graphql: ReturnType<typeof callGraphql>;
  http: ReturnType<typeof call>;
  subscriptionClient: ReturnType<typeof subscriptionClient>;
  auth: ReturnType<typeof auth>;
  gql: typeof gql;
}

function testWithSandbox(description: string, fn: (args: TestGoodies) => void) {
  const workerId = process.env.JEST_WORKER_ID;
  if (typeof workerId === 'undefined') {
    throw new Error(
      'expected Jest worker id to be defined in process.env.JEST_WORKER_ID'
    );
  }
  const [env, config] = createSandboxEnv(Number(workerId));

  const testGoodies = {
    graphql: callGraphql(config),
    http: call(config),
    subscriptionClient: subscriptionClient(config),
    auth: auth(config),
    gql,
  };

  return describe(description, () => {
    beforeAll(async () => {
      await sandbox.start(env, config);
    }, 20000);

    afterAll(async () => {
      await sandbox.stop();
      await timeout(4000);
    });

    fn(testGoodies);
  });
}

export default testWithSandbox;
