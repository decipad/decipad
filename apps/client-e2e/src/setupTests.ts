// playwright globals for browser tests
import 'jest-playwright-preset';
import fetch from 'isomorphic-fetch';
import waitForExpect from 'wait-for-expect';

beforeAll(async () => {
  const baseURL = process.env.TEST_BASE_URL || 'http://localhost:4200/';

  await waitForExpect(
    async () => {
      try {
        const { status } = await fetch(baseURL);
        expect(status).toEqual(200);
      } catch (fetchError) {
        expect(fetchError).toEqual(null);
      }
    },
    50000,
    500
  );
}, 60000);
