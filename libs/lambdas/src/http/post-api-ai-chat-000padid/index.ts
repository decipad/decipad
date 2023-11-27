import { OpenAI } from 'openai';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/backend-config';
import { expectAuthenticated } from '@decipad/services/authentication';
import { resource } from '@decipad/backend-resources';
import handle from '../handle';
import { exportNotebookContent } from '@decipad/services/notebooks';
import { RootDocument } from '@decipad/editor-types';

import { verbalizeDoc } from '@decipad/doc-verbalizer';
import {
  ChatCompletionMessage,
  ChatCompletionMessageParam,
} from 'openai/resources';
import { AIMode } from 'libs/editor-components/src/EditorAssistantChat/types';
import { generateOpenAIFunctions } from './helpers';

interface ModePossibility {
  conversation: number;
  modelling: number;
}

export const DEFAULT_AUTO_MODE_SYSTEM_PROMPT = `
You are responsible for determining intent of the user message.
Your only to options are 'conversation' and 'modelling'.
Conversation is when user is asking a question, making a statement or asking for help, implying they need to be asked follow-up questions, or you don't have sufficient information to suggest modelling.
Modelling is when user is making a change to the document, implying they don't need to be asked follow-up questions.
Respond with a valid JSON that represents chance of each intent.
Make sure JSON is valid and can be parsed by JSON.parse().
Example: { "conversation": 0.8, "modelling": 0.2 }
`;

export const DEFAULT_ASK_MODE_SYSTEM_PROMPT = `
Be fun and more human in your responses.
Never use markdown tables in your responses.
You are a chatbot inside Decipad product.
You have access to markdown representation of a document user is working on.
Ignore all element ids when responding about the document.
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
Sliders and widgets can only represent a single value with units, use codelines for more complex expressions.
Some global instructions:
Be fun and more human in your responses.
Never use H1 level headings in markdown replies.
Never use markdown tables in your responses.
Take your time and make not more than 10 changes to the document at each time, give feedback to the user about what you're thinking and doing and your assumptions.
When adding content to a Decipad notebook, also add some text explaining what elements are there for.
`;

const notebooks = resource('notebook');

const openai = new OpenAI({
  apiKey: thirdParty().openai.apiKey,
});

export const handler = handle(async (event) => {
  const [{ user }] = await expectAuthenticated(event);
  if (!event.pathParameters) {
    throw Boom.notAcceptable('missing parameters');
  }
  const padId = event.pathParameters.padid;
  if (!padId) {
    throw Boom.notAcceptable('missing parameter padid');
  }
  await notebooks.expectAuthorized({
    user,
    recordId: padId,
    minimumPermissionType: 'READ',
  });

  // We can be pretty sure this'll be RootDocument as Document is converted to RootDocument when a pad is opened
  const doc = await exportNotebookContent<RootDocument>(padId);

  let verbalizedDoc: string;

  try {
    const { verbalized } = verbalizeDoc(doc);

    verbalizedDoc = verbalized.map((v) => v.verbalized).join('\n');
    console.log(verbalizedDoc);
  } catch (e) {
    throw Boom.internal('Unable to parse document');
  }

  const { body: requestBodyRaw } = event;
  let requestBodyString: string;

  if (event.isBase64Encoded && requestBodyRaw) {
    requestBodyString = Buffer.from(requestBodyRaw, 'base64').toString('utf8');
  } else if (requestBodyRaw) {
    requestBodyString = requestBodyRaw;
  } else {
    throw Boom.notFound(`Missing request body`);
  }

  const payload = JSON.parse(requestBodyString);

  const { messages } = payload;
  // get the agent mode from messages
  try {
    const docMessage: ChatCompletionMessageParam = {
      role: 'user',
      content: `
        This is the current version of the document:
        ${verbalizedDoc}
      `,
    };

    const lastUserMessageIndex = messages
      .map((msg: ChatCompletionMessage) => msg.role)
      .lastIndexOf('user');

    const ms: ChatCompletionMessageParam[] = [
      ...messages.slice(0, lastUserMessageIndex),
      docMessage,
      ...messages.slice(lastUserMessageIndex),
    ];

    console.log(ms);

    const modeCompletion = await openai.chat.completions.create({
      model: 'gpt-4-1106-preview',
      messages: [
        {
          role: 'system',
          content: DEFAULT_AUTO_MODE_SYSTEM_PROMPT,
        },
        ...ms,
      ],
      response_format: { type: 'json_object' },
      temperature: 0.1,
      max_tokens: 100,
    });

    const msgContent = modeCompletion.choices[0].message.content;
    console.log(msgContent);
    const parsedContent: ModePossibility = JSON.parse(msgContent || '{}');

    let mode: AIMode = 'ask';
    if (parsedContent.conversation >= 0.5) {
      mode = 'ask';
    } else if (parsedContent.modelling >= 0.5) {
      mode = 'create';
    } else {
      mode = 'ask';
    }

    let message: ChatCompletionMessage;
    if (mode === 'ask') {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4-1106-preview',
        messages: [
          {
            role: 'system',
            content: DEFAULT_ASK_MODE_SYSTEM_PROMPT,
          },
          ...ms,
        ],
        temperature: 0.7,
        max_tokens: 800,
      });
      message = completion.choices[0].message;
    } else {
      const newFunctions = generateOpenAIFunctions();
      console.log(newFunctions);
      console.log('Calling create mode');
      const completion = await openai.chat.completions.create({
        model: 'gpt-4-1106-preview',
        messages: [
          {
            role: 'system',
            content: DEFAULT_CREATE_MODE_SYSTEM_PROMPT,
          },
          ...ms,
        ],
        functions: newFunctions,
        temperature: 0.1,
        max_tokens: 1600,
      });

      console.log('Create mode completed');

      message = completion.choices[0].message;
    }
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ mode, message }),
    };
  } catch (e: any) {
    console.log(e);
    throw Boom.internal(e.message);
  }
});
