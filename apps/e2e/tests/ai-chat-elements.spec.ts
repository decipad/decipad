import { test } from './manager/decipad-tests';

test('AI adds basic formula block @AI', async ({ testUser }) => {
  const { aiAssistant } = testUser;

  await aiAssistant.openPannel();
  await aiAssistant.mockAddFormula();
});
