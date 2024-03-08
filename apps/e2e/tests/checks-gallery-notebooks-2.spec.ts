import { expect, test } from './manager/decipad-tests';
import fs from 'fs';
import path from 'path';

const matcher = process.env.SELECT_NOTEBOOK || '';

const files = fs.readdirSync(
  path.join(__dirname, '..', '__fixtures__', 'gallery')
);
const jsonFiles = files
  .filter((file) => file.endsWith('.json'))
  .filter((file) => file.includes(matcher));

for (const file of jsonFiles) {
  test(`Check gallery template: ${file}`, async ({ testUser }) => {
    const filePath = path.join(
      __dirname,
      '..',
      '__fixtures__',
      'gallery',
      file
    );
    const fileContent = fs.readFileSync(filePath, 'utf-8'); // Read file content as string
    const source = JSON.parse(fileContent); // Parse JSON content into JavaScript object

    await testUser.importNotebook(source);
    await testUser.notebook.waitForEditorToLoad();

    await test.step(`Check errors on`, async () => {
      await expect(async () => {
        // See if it has errors in calculations
        await expect(
          testUser.page.getByTestId('code-line-warning'),
          `calculation errors visible`
        ).toBeHidden();

        // See if it has error blocks
        await expect(
          testUser.page.getByTestId('error-block'),
          `broken blocks visible`
        ).toBeHidden();

        // See if it has results that didn't load or magic errors, the code base uses loading-results & loading-animation
        await expect(
          testUser.page.getByTestId('loading-results'),
          `loading blocks visible`
        ).toBeHidden();

        // check if inline numbers or integrations get stuck loading, the code base uses loading-results & loading-animation
        await expect(
          testUser.page.getByTestId('loading-animation'),
          `loading blocks visible`
        ).toBeHidden();
      }).toPass({
        // Probe, wait 1s, probe, wait 2s, probe, wait 10s, probe, wait 10s, probe
        // ... Defaults to [100, 250, 500, 1000].
        intervals: [4_000],
        timeout: 20_000,
      });
    });
  });
}
