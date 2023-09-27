import { nanoid } from 'nanoid';

export type Message = {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly text: string;
};

export const mockSendMessage = async (value: string) => {
  // ? Business logic to send message to backend goes here
  const newMessage: Message = {
    id: nanoid(),
    role: 'user',
    text: value,
  };

  return new Promise<Message>((resolve) => {
    setTimeout(() => {
      resolve(newMessage);
    }, 100);
  });
};

const mdResponses = [
  `
ROI (Return on Investment) can be calculated using the following formula:

\`ROI = (Net Profit / Cost of Investment) * 100\`

Where:
- *Net Profit* is the total profit generated from the investment.
- Cost of Investment is the initial cost or amount you invested.

Please provide the values for Net Profit and Cost of Investment to calculate your ROI.
`,
  `
Plug in the values:
\`\`Net Profit = $257,000\`\`
\`\`Cost of Investment = $257,000\`\`

Now, let's calculate it:

ROI = (257,000 / 25,000) * 100 ROI = 10.28 * 100 ROI = 1,028%

Your ROI for the business investment is 1,028%.
`,
];

export const messages: Message[] = [
  {
    id: nanoid(),
    role: 'user',
    text: 'I want to calculate my ROI for a business investment',
  },
  {
    id: nanoid(),
    role: 'assistant',
    text: mdResponses[0],
  },
  {
    id: nanoid(),
    role: 'user',
    text: 'Sure, the Profit sits at $257K, the Investment was 25K',
  },
  {
    id: nanoid(),
    role: 'assistant',
    text: mdResponses[1],
  },
];
