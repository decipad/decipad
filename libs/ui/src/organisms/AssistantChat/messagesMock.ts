import { Message, ResponseMessage } from '@decipad/react-contexts';
import { nanoid } from 'nanoid';

const assistantResponsesMock = [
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
  `
Certainly! Here's an example of JavaScript code written in a Markdown code block:\n\n\`\`\`javascript\n// Declare a variable\nlet greeting = \"Hello, World!\";\n\n// Print the greeting to the console\nconsole.log(greeting);\n\`\`\`\n\nIn the above code, we declare a variable \`greeting\` and assign it the value \"Hello, World!\". Then, we use \`console.log()\` to print the greeting to the console.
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
  const newMessage: ResponseMessage = {
    id: nanoid(),
    role: 'assistant',
    text: assistantResponsesMock[
      Math.floor(Math.random() * assistantResponsesMock.length)
    ],
    hasInsertActions: true,
    responseTo: messageId,
  };

  return new Promise<ResponseMessage>((resolve) => {
    setTimeout(() => {
      resolve(newMessage);
    }, 500);
  });
};
