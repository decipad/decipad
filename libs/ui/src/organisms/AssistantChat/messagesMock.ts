import { Message } from '@decipad/react-contexts';
import { nanoid } from 'nanoid';

const assistantResponsesMock = [
  `
ROI (Return on Investment) can be calculated using the following formula:

\`ROI = (Net Profit / Cost of Investment) * 100\`

Where:
- *Net Profit* is the total profit generated from the investment.
- Cost of Investment is the initial cost or amount you invested.

Please provide the values for Net Profit and Cost of Investment to calculate your ROI.

Plug in the values:
\`\`Net Profit = $257,000\`\`
\`\`Cost of Investment = $257,000\`\`

*Now, let's calculate it:*

ROI = (257,000 / 25,000) * 100 ROI = 10.28 * 100 ROI = 1,028%

Your ROI for the business investment is 1,028%.

Certainly! Here's an example of JavaScript code written in a Markdown code block:\n\n\`\`\`decipad\nROI = (257,000 / 25,000) * 100\n\`\`\`\n\nIn the above code, we declare a variable \`greeting\` and assign it the value "Hello, World!". Then, we use \`console.log()\` to print the greeting to the console.

# Calculating ROI for Your Business

In this guide, we'll explore the essential steps for calculating Return on Investment (ROI) for your company.

For more financial insights, [visit our finance section](https://www.example.com/finance).

**ROI** is a crucial metric for assessing your business's performance. You can calculate it as follows:

1. Identify your **Net Profit**.
2. Determine the **Total Investment** made.

| Year | Net Profit ($)  | Total Investment ($)  |
|------|-----------------|-----------------------|
| 2020 | $100,000        | $500,000              |
| 2021 | $150,000        | $600,000              |

To calculate ROI for 2020: \`ROI = ($100,000 / $500,000) * 100%\`

3. Calculate ROI for each year.
   - For 2020: 20%
   - For 2021: 25%
4. Analyze the trend and make informed decisions.
`,
];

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

export const mockGetResponse = async (messageId: string) => {
  // ? Business logic to get response from backend goes here
  const newMessage: Message = {
    id: nanoid(),
    role: 'assistant',
    text: assistantResponsesMock[
      Math.floor(Math.random() * assistantResponsesMock.length)
    ],
    actions: [
      {
        type: 'insert',
        text: 'Net Profit = $257,000',
      },
    ],
    responseTo: messageId,
  };

  return new Promise<Message>((resolve) => {
    setTimeout(() => {
      resolve(newMessage);
    }, 2000);
  });
};
