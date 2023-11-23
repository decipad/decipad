import { expect, test } from './manager/decipad-tests';

test('AI adds Basic Formula Block @api', async ({ testUser }) => {
  const { page, notebook } = testUser;

  await test.step('change notebook status', async () => {
    const responses = [
      {
        mode: 'create',
        message: {
          role: 'assistant',
          content: null,
          function_call: {
            name: 'add_calculation',
            arguments: '{"label":"SimpleAddition","math_statement":"1 + 1"}',
          },
        },
      },
      {
        mode: 'create',
        message: {
          role: 'assistant',
          content: 'done',
        },
      },
      // Add more responses as needed
    ];

    let responseIndex = 0;

    // Mock the api call before navigating
    await page.route('*/**/api/ai/chat/*', async (route) => {
      const json = responses[responseIndex];
      responseIndex = (responseIndex + 1) % responses.length; // Cycle through responses
      await route.fulfill({ json });
    });
  });
  await expect(async () => {
    await page.getByLabel('SparklesAI').click();
    await expect(page.getByTestId('message-input')).toBeVisible();
  }, "AI show didn't open").toPass();

  await page.getByTestId('message-input').click();
  await page.getByTestId('message-input').fill('add slider');
  await page.getByRole('button', { name: 'Send' }).click();

  await expect(async () => {
    await expect(page.getByText('SimpleAddition')).toBeVisible();
    await expect(page.getByText('done lol')).toBeVisible();
  }, "Calculation wasn't added").toPass();
});
