export async function setUp() {
  await page.goto('/');
}

export async function getPageText() {
  return await page.$eval('body', (bod) => bod.innerText);
}
