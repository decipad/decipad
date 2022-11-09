export const signOut = async ({ page }) => {
  await page.goto('/api/auth/signout');
  await page.waitForSelector('button[type="submit"]');
  await page.click('button[type="submit"]');
};

export async function setUp({ page }) {
  await signOut({ page });
  await Promise.all([page.goto('/'), page.waitForEvent('load')]);
}
