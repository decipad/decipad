export const functions = [
  {
    name: 'summarize',
    description: 'Summarize actions taken',
    parameters: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The text to summarize',
        },
      },
      required: ['text'],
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
          description:
            'The mathematical statement to calculate in Decipad language',
        },
      },
      required: ['label', 'math_statement'],
    },
  },
  {
    name: 'variable_to_input_widget',
    description:
      'Call this function to turn a variable into an input_widget that the user can adjust',
    parameters: {
      type: 'object',
      properties: {
        variable_name: {
          type: 'string',
          description: 'The name of the variable to turn into an input widget',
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
    name: 'change_element',
    description:
      "Call this function to update, change and delete existing elements in the user's document",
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
