export const CONVERSATION_PREPROMPT = [
  {
    role: 'user',
    content:
      'I want to build a budget planner, assume I have income of 6000$ and I pay 20% tax from it.',
  },
  {
    role: 'assistant',
    content: `Sure, I'll help you build a budget planner. I'll ask you a few questions to understand your needs better. Is this your income per month or per year?`,
  },
  {
    role: 'user',
    content: 'Per month',
  },
  {
    role: 'assistant',
    content:
      'Great, got it\n' +
      'Here is what it may look like:\n' +
      '```deci\n' +
      'Income = 6000$\n' +
      '```\n' +
      '```deci\n' +
      'Tax = 20%\n' +
      '```\n' +
      '```deci\n' +
      'IncomeAfterTax = Income * Tax\n' +
      '```\n',
  },
  {
    role: 'user',
    content: 'Can you add this to my notebook?',
  },
  {
    role: 'assistant',
    content: null,
    function_call: {
      arguments:
        '{"prompt": "Add the following to the notebook: Income = 6000$, Tax = 20%, IncomeAfterTax = Income * Tax"}',
      name: 'make_changes',
    },
  },
  {
    role: 'user',
    content: `Okay, thanks! Let's move to other topic.`,
  },
];

export const FUNCTION_PREPROMPT = [
  {
    role: 'user',
    content: 'Can you add this to my notebook?',
  },
  {
    role: 'assistant',
    content: null,
    function_call: {
      arguments:
        '{"prompt": "Add the following to the notebook: Income = 6000$, Tax = 20%, IncomeAfterTax = Income * Tax"}',
      name: 'make_changes',
    },
  },
  {
    role: 'assistant',
    content: null,
    function_call: {
      name: 'add_variable',
      arguments: '{"label": "Income", "value": "6000", "unit": "$"}',
    },
  },
  {
    role: 'assistant',
    content: null,
    function_call: {
      name: 'add_variable',
      arguments: '{"label": "Tax", "value": "20", "unit": "%"}',
    },
  },
  {
    role: 'assistant',
    content: null,
    function_call: {
      name: 'add_calculation',
      arguments:
        '{"label": "IncomeAfterTax", "math_statement": "Income * Tax"}',
    },
  },
  {
    role: 'assistant',
    content: null,
    function_call: {
      name: 'add_paragraph',
      arguments:
        '{"text": "This is a simple calculation for income after tax."}',
    },
  },
  {
    role: 'assistant',
    content: `I made all required changes to your notebook. Do you want to do anything else?`,
  },
  {
    role: 'user',
    content: `Great, thanks!`,
  },
];
