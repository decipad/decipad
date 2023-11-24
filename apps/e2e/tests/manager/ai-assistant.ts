import { expect, type Locator, type Page } from '@playwright/test';

export class AiAssistant {
  readonly page: Page;
  readonly messageInput: Locator;
  readonly chatToggle: Locator;
  readonly sendMessage: Locator;
  readonly finishedMessage = {
    mode: 'create',
    message: {
      role: 'assistant',
      content: 'done',
    },
  };
  readonly addFormulaMessage = [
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
    this.finishedMessage,
  ];

  constructor(page: Page) {
    this.page = page;
    this.messageInput = this.page.getByTestId('message-input');
    this.chatToggle = this.page.getByLabel('SparklesAI');
    this.sendMessage = this.page.getByRole('button', { name: 'Send' });
  }

  /**
   * Mock AI Assistant response.
   *
   */
  async mockAPI(
    responses: {
      mode: string;
      message: {
        role: string;
        content: string | null;
        function_call?: {
          name: string;
          arguments: string;
        };
      };
    }[]
  ) {
    let responseIndex = 0;
    await this.page.route('*/**/api/ai/chat/*', async (route) => {
      const json = responses[responseIndex];
      responseIndex = (responseIndex + 1) % responses.length; // Cycle through responses
      await route.fulfill({ json });
    });
  }

  /**
   * Send AI Assistant Message
   */
  async sendChatMessage(message: string) {
    await this.messageInput.click();
    await this.messageInput.fill(message);
    await this.sendMessage.click();
  }

  /**
   * Mock AI Assistant adding a formula.
   */
  async mockAddFormula() {
    await this.mockAPI(this.addFormulaMessage);
    await this.sendChatMessage('add formula');
    await expect(async () => {
      await expect(this.page.getByText('SimpleAddition')).toBeVisible();
      await expect(this.page.getByText('done')).toBeVisible();
    }, "Calculation wasn't added").toPass();
  }

  /**
   * Open AI Assistant Pannel.
   */
  async openPannel() {
    await expect(async () => {
      await this.chatToggle.click();
      await expect(this.messageInput).toBeVisible();
    }, "AI show didn't open").toPass();
  }
}
