import { getPageText } from './page-utils';
import { setUp } from './page-utils/Home';

beforeAll(async () => {
  await setUp();
});

test('Should display welcome message', async () => {
  expect(await getPageText()).toMatch(/make better decisions/i);
});
