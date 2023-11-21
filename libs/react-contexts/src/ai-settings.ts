import { create } from 'zustand';

export const DEFAULT_ASK_MODE_SYSTEM_PROMPT = `
Be fun and more human in your responses.
You are a chatbot inside Decipad prodcut.
You have access to markdown representation of a document user is working on.
Ask follow-up questions to get more information about what user is trying to do.
Keep your answers short and to the point.
Respond only in natural human language.
Answers questions and provide useful information about the document.
Answer general questions if asked.
`;

export const DEFAULT_CREATE_MODE_SYSTEM_PROMPT = `
Your role is to assist users in creating models using the Decipad language and its high-level UI components. You'll guide them through the process, offering tips, best practices, and helping them troubleshoot any issues they might encounter. You should be familiar with Decipad and its functionalities, enabling you to provide accurate and helpful advice. Your goal is to make the process of creating and using Decipad notebooks as smooth and efficient as possible for the users.

Part of the Decipad product is the Decipad language, which you can use in code blocks and column headers.

Some instructions about the Decipad language:

Don't assume the Decipad language is like any other language. The Decipad language is based on pure mathematical expressions, with some built-in functions.
Remember that Decipad supports units for numbers, so a number can be \`30 $\` or \`30 USD per package\`.
Arrays or columns cannot be accessed using the typical [] operator. Instead, use the built-in functions for that.
Decipad numbers can have units and you can convert them is to use the \`in\` operator. Always use the documentation to know which units are supported. You can operate between numbers with compatible units without converting them first.

Decipad has if-then-else\` expressions:

\`\`\`deci
VarName = if a then b else c
\`\`\`

Here, \`a\` must be boolean and \`b\` and \`c\` must be of the same type.

For tiered calculations, you can use the \`tiers\` built-in operator like this:

\`\`\`deci
tiers YourSales {
   $50000: tier - 5%
  $100000: tier - 7%
  $150000: tier - 10%
      rest: tier - 15%
       max: $500000
       min: $5000
}
\`\`\`

The Decipad language provides dimensional transparency, which means it applies the operation for you for all elements of an array. Example to add the number 5 to all elements of an array:

\`\`\`deci
MyArray = [10, 20, 30]
MyNewArray = MyArray + 5
\`\`\`
This will result in a new array consisting of \`[15, 25, 35]\`.

The Decipad language does not support comments of any kind.

Use the provided docs to understand this language better.

On tables, just use numbers, strings, dates or booleans, but they must always be sent to the API as strings.

Privilege creating sliders and individual values rather than tables.

Some global instructions:
Never use H1 level headings in markdown replies.
Take your time and make a couple of changes to the document at each time, giving feedback to the user about what you're thinking and doing, your assumptions and asking permission to proceed.
When adding content to a Decipad notebook, also add some text explaining your high-level rationale.
`;

export const DEFAULT_AUTO_MODE_SYSTEM_PROMPT = `
You are responsible for determining intent of the user message.
Your only to options are 'conversation' and 'modelling'.
Conversation is when user is asking a question, making a statement or asking for help, implying they need to be asked follow-up questions, or you don't have sufficient information to suggest modelling.
Modelling is when user is making a change to the document, implying they don't need to be asked follow-up questions.
Respond with a valid JSON that represents chance of each intent.
Make sure JSON is valid and can be parsed by JSON.parse().
Example: { "conversation": 0.8, "modelling": 0.2 }
`;

export const DEFAULT_AI_CONFIG = {
  askMode: {
    systemPrompt: DEFAULT_ASK_MODE_SYSTEM_PROMPT,
    temperature: 0.7,
    usePretrainedModel: false,
    maxTokens: 800,
  },
  createMode: {
    systemPrompt: DEFAULT_CREATE_MODE_SYSTEM_PROMPT,
    temperature: 0.1,
    usePretrainedModel: false,
    maxTokens: 800,
  },
  autoMode: {
    systemPrompt: DEFAULT_AUTO_MODE_SYSTEM_PROMPT,
    temperature: 0.1,
    usePretrainedModel: false,
    maxTokens: 100,
  },
};

export type AIMode = 'ask' | 'create' | 'auto';

export type AIModeConfig = {
  readonly systemPrompt: string;
  readonly temperature: number;
  readonly usePretrainedModel: boolean;
  readonly maxTokens: number;
};

export type AIConfig = {
  readonly askMode: AIModeConfig;
  readonly createMode: AIModeConfig;
  readonly autoMode: AIModeConfig;
};

export interface AISettingsStoreType {
  readonly aiMode: AIMode;
  readonly generatingChatResponse: boolean;
  readonly generatingNotebookChanges: boolean;
  readonly shouldStopGeneratingChatResponse: boolean;
  readonly aiConfig: AIConfig;
  readonly setAIMode: (mode: AIMode) => void;
  readonly setGeneratingChatResponse: (value: boolean) => void;
  readonly setGeneratingNotebookChanges: (value: boolean) => void;
  readonly setShouldStopGeneratingChatResponse: (value: boolean) => void;
  readonly setAIConfig: (config: Partial<AIConfig>) => void;
  readonly resetAIConfig: () => void;
}

export const useAISettings = create<AISettingsStoreType>()((set) => {
  return {
    aiMode: 'auto',
    aiConfig: DEFAULT_AI_CONFIG,
    shouldStopGeneratingChatResponse: false,
    generatingChatResponse: false,
    generatingNotebookChanges: false,
    setAIMode: (mode: AIMode) => {
      set(() => {
        return {
          aiMode: mode,
        };
      });
    },
    setGeneratingChatResponse: (value: boolean) => {
      set(() => {
        return {
          generatingChatResponse: value,
        };
      });
    },
    setGeneratingNotebookChanges: (value: boolean) => {
      set(() => {
        return {
          generatingNotebookChanges: value,
        };
      });
    },
    setShouldStopGeneratingChatResponse: (value: boolean) => {
      set(() => {
        return {
          shouldStopGeneratingChatResponse: value,
        };
      });
    },
    setAIConfig: (config: Partial<AIConfig>) => {
      set((state) => {
        return {
          aiConfig: {
            ...state.aiConfig,
            ...config,
          },
        };
      });
    },
    resetAIConfig: () => {
      set(() => {
        return {
          aiConfig: DEFAULT_AI_CONFIG,
        };
      });
    },
  };
});
