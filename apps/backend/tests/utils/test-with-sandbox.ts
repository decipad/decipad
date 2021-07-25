/* eslint-env jest */

import sandbox from './sandbox';

function testWithSandbox(description: string, fn: () => void) {
  return describe(description, () => {
    beforeAll(async () => {
      await sandbox.start();
    });

    afterAll(async () => {
      await sandbox.stop();
    });

    fn();
  });
}

export default testWithSandbox;
