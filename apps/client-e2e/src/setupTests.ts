// playwright globals for browser tests
import 'jest-playwright-preset';
import fetch from 'isomorphic-fetch';
import waitForExpect from 'wait-for-expect';
import { baseUrl } from '../testConfig';

beforeAll(async () => {
  await waitForExpect(
    async () => {
      try {
        const { status } = await fetch(baseUrl);
        expect(status).toEqual(200);
      } catch (fetchError) {
        expect(fetchError).toEqual(null);
      }
    },
    50000,
    500
  );
}, 60000);
