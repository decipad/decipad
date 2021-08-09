import waitForExpect from 'wait-for-expect';
import { getPageText } from './page-utils';
import { setUp } from './page-utils/Home';

beforeAll(async () => {
  await setUp();
});

it('displays a welcome message', async () => {
  await waitForExpect(async () => {
    expect(await getPageText()).toMatch(/make better decisions/i);
  });
});
