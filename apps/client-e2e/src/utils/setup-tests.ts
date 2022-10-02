// playwright globals for browser tests
import fetch from 'isomorphic-fetch';
import 'jest-playwright-preset';
import waitForExpect from 'wait-for-expect';
import { baseUrl } from '../../testConfig';

waitForExpect.defaults.interval = 500;
waitForExpect.defaults.timeout = 10000;

beforeAll(async () => {
  await waitForExpect(
    async () => {
      const result = await fetch(baseUrl);
      expect(result).toMatchObject({ status: 200 });
      expect(result.text()).not.toContain('Error');
    },
    50000,
    500
  );
}, 60000);
