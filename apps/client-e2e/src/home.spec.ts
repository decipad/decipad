import { setUp, getTagLine } from './page-utils/Home';

beforeAll(async () => {
  await setUp();
}, 60 * 1000);

test('Should display welcome message', async () => {
  expect(await getTagLine()).toMatchInlineSnapshot(`"MAKE BETTER DECISIONS"`);
});
