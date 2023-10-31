export const functions = [
  {
    name: 'give_summary',
    description:
      "Call this function if you don't have any functions to call and just want to give a summary of the user's document",
    parameters: {
      type: 'object',
      properties: {
        summary: {
          type: 'string',
          description: 'The summary to give the user',
        },
      },
      required: ['summary'],
    },
  },
  {
    name: 'answer_question',
    description:
      "Call this function if you don't have any functions to call and need to answer a question the user asked",
    parameters: {
      type: 'object',
      properties: {
        answer: {
          type: 'string',
          description: 'The answer to the question the user asked',
        },
      },
      required: ['answer'],
    },
  },
  {
    name: 'add_variable',
    description:
      "Call this function if you want to add a single variable to the user's document",
    parameters: {
      type: 'object',
      properties: {
        label: {
          type: 'string',
          description: 'The label of the variable in PascalCase',
        },
        value: {
          type: 'string',
          description: 'The value of the variable',
        },
        unit: {
          type: 'string',
          description: 'The unit of the variable',
        },
      },
      required: ['label', 'value'],
    },
  },
  {
    name: 'add_calculation',
    description:
      "Call this function to add a basic mathematical calculation that can use variables to the user's document",
    parameters: {
      type: 'object',
      properties: {
        label: {
          type: 'string',
          description: 'The label of the calculation in PascalCase',
        },
        math_statement: {
          type: 'string',
          description: 'The mathematical statement to calculate',
        },
      },
      required: ['label', 'math_statement'],
    },
  },
  {
    name: 'variable_to_slider',
    description:
      'Call this function to turn a variable into a slider that the user can adjust',
    parameters: {
      type: 'object',
      properties: {
        variable_name: {
          type: 'string',
          description: 'The name of the variable to turn into a slider',
        },
      },
      required: ['variable_name'],
    },
  },
  {
    name: 'add_paragraph',
    description:
      "Call this function to add a paragraph of text to the user's document",
    parameters: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The text to add to the document',
        },
      },
      required: ['text'],
    },
  },
  {
    name: 'update_document',
    description:
      "Call this function to update existing elements in the user's document or create new ones",
    parameters: {
      type: 'object',
      properties: {
        prompt: {
          type: 'string',
          description: 'The prompt to use to make changes the document',
        },
      },
      required: ['prompt'],
    },
  },
];
