export async function setUp() {
  await page.goto('/');
  await page.waitForSelector('h2');
}

export async function getTagLine() {
  return await (await page.$('h2'))?.innerText();
}
