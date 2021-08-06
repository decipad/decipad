import waitForExpect from 'wait-for-expect';
import { getPageText } from '.';

export async function setUp() {
  await page.goto('/');
  await waitForExpect(async () => {
    expect(getPageText()).not.toMatch(/loading\.\.\./i);
  });
}
