/* eslint-disable playwright/no-skipped-test */
import { test } from './manager/decipad-tests';

// TODO: we skip these tests because apparenly we can't mock websockets using playwright

test.skip('AI adds variable block @AI', async ({ testUser }) => {
  const { aiAssistant } = testUser;

  await aiAssistant.openPannel();
  await aiAssistant.mockAddVariable();
});

test.skip('AI adds basic formula block @AI', async ({ testUser }) => {
  const { aiAssistant } = testUser;

  await aiAssistant.openPannel();
  await aiAssistant.mockAddFormula();
});

test.skip('AI transform variable on input widget @AI', async ({ testUser }) => {
  const { aiAssistant } = testUser;

  await aiAssistant.openPannel();
  await aiAssistant.mockInputWidget();
});

test.skip('AI transform input widget on slider @AI', async ({ testUser }) => {
  const { aiAssistant } = testUser;

  await aiAssistant.openPannel();
  await aiAssistant.mockSliderWidget();
});

test.skip('AI adds notebook paragraph @AI', async ({ testUser }) => {
  const { aiAssistant } = testUser;

  await aiAssistant.openPannel();
  await aiAssistant.mockParagraph();
});

test.skip('AI adds table to notebook @AI', async ({ testUser }) => {
  const { aiAssistant } = testUser;

  await aiAssistant.openPannel();
  await aiAssistant.mockTable();
});
