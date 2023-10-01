/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
import { PromptTemplate } from 'langchain/prompts';
import { Document } from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import { debug } from '../debug';
import { schema, template, instructions } from '../config';
import { getOpenAI } from '../utils/openAi';
import {
  ChatCompletionCreateParamsNonStreaming,
  ChatCompletionMessage,
} from 'openai/resources/chat';
import { codeAssistant } from '../codeAssistant/codeAssistant';
import stringify from 'json-stringify-safe';
import { verbalizeDoc } from '@decipad/doc-verbalizer';
import { createComputationalSummary } from '../utils/createComputationalSummary';
import { parseJSONResponse } from '../utils/parseJSONResponse';
import { isElement } from '@udecode/plate';
import { assembleDocument } from '../utils/assembleDocument';

export const suggestNewContentToFulfillRequest = async (
  content: Document,
  request: string
): Promise<Document> => {
  debug('suggestNewContentToFulfillRequest', content, request);
  const openAi = getOpenAI();

  const promptTemplate = PromptTemplate.fromTemplate(template);
  const verbalizedDocument = verbalizeDoc(content);
  // const computationalSummary = createComputationalSummary(content);
  const intro = (
    await promptTemplate.invoke({
      schema,
      instructions,
    })
  ).toString();

  const messages: ChatCompletionMessage[] = [
    {
      role: 'system',
      content: intro,
    },
    {
      role: 'user',
      content: `I have a document that contains the following blocks:

${stringify(
  verbalizedDocument.verbalized.map((v) => ({
    blockId: v.element.id,
    blockDescription: v.verbalized,
  })),
  null,
  ' '
)}

If I were to ask you to make the following modifications to this document:

${JSON.stringify(request)}

What would be the individual JSON blocks you would need to fulfil this request?
Please reply with a JSON array that contains the ids (as sole strings) of the blocks you would need.
Reply with valid JSON only.
If you wouldn't need any block, reply with an empty JSON array.
Only reply with a single JSON array, nothing else.
No comments.
`,
    },
  ];

  let maxIterations = 5;
  let done = false;
  let haveRelevantBlockIds = false;
  let failedCode = false;
  let triedCode = false;
  let reply: ChatCompletionMessage;

  const generateChatCompletion = async () => {
    const makeFunctionsAvailable =
      haveRelevantBlockIds && !failedCode && !triedCode;
    const createOptions: ChatCompletionCreateParamsNonStreaming = {
      messages,
      model: 'gpt-3.5-turbo-16k',
      temperature: 0,
      functions: makeFunctionsAvailable
        ? [
            {
              name: 'generate_decilang_code',
              description:
                'generate a simple text expression of Decipad language from a description. NEVER use this to generate JSON.',
              parameters: {
                type: 'object',
                properties: {
                  description: {
                    type: 'string',
                    description:
                      'The textual description of the expression you need.',
                  },
                },
                required: ['description'],
              },
            },
          ]
        : undefined,
    };
    if (makeFunctionsAvailable) {
      createOptions.function_call = 'auto';
    }
    return openAi.chat.completions.create(createOptions);
  };

  const parseRelevantBlockIds = () => {
    console.log('parseRelevantBlockIds', reply);
    messages.push(reply);
    try {
      const relevantBlockIds = parseJSONResponse(
        getDefined(
          reply.content,
          'no reply content for parsing relevant block ids'
        )
      );
      if (!Array.isArray(relevantBlockIds)) {
        messages.push({
          role: 'user',
          content: `Your reply should have been a JSON array, and it's not.
Please reply in JSON only, no comments.`,
        });
        return;
      }
      if (!relevantBlockIds.every((blockId) => typeof blockId === 'string')) {
        messages.push({
          role: 'user',
          content: `Your reply should have been a JSON array with the block ids in them, in the form of individual strings, and it's not.
Please reply in JSON only with an array of strings. No comments.`,
        });
        return;
      }
      haveRelevantBlockIds = true;
      messages.splice(1); // remove anything about getting the relevant blocks so we don't confuse the AI

      if (!relevantBlockIds.length) {
        messages.push({
          role: 'user',
          content: `Please reply with an array containing the new blocks to add to a document that strictly satisfy the request ${JSON.stringify(
            request
          )}.
JSON only. No comments`,
        });
        return;
      }
      const relevantBlocks = verbalizedDocument.verbalized
        .filter((v) =>
          (relevantBlockIds as Array<string>).includes(v.element.id)
        )
        .map((v) => v.element);
      messages.push({
        role: 'user',
        content: `Here is the list of blocks you may need to change:

${stringify(relevantBlocks, null, '\t')}

Please reply with a new version of these blocks that satisfies the request ${JSON.stringify(
          request
        )}.
`,
      });
    } catch (err) {
      messages.push({
        role: 'user',
        content: `I could not parse your response as JSON. I had the following error: "${
          (err as Error).message
        }".
JSON only, no comments. Don't apologize.`,
      });
    }
  };

  const makeFunctionCall = async () => {
    if (reply?.function_call?.name === 'generate_decilang_code') {
      triedCode = true;
      const codePrompt = (
        parseJSONResponse(reply.function_call.arguments) as {
          description: string;
        }
      ).description;
      console.log('code prompt: %j', codePrompt);
      const codeSnippet = await codeAssistant(
        createComputationalSummary(content),
        codePrompt
      );
      console.log('code snippet:', codeSnippet);
      if (codeSnippet) {
        messages.push(reply);
        messages.push({
          role: 'function',
          content: codeSnippet,
          name: reply.function_call.name,
        } as ChatCompletionMessage);
      } else {
        failedCode = true;
        if (reply.content && haveRelevantBlockIds) {
          done = true;
        }
        console.log('code was not valid');
      }
    } else {
      throw new Error(`unknown function ${reply?.function_call?.name}`);
    }
  };

  const generateFinalReply = (): Document | undefined => {
    const response = getDefined(reply?.content, 'no reply');
    debug('suggestNewContentToFulfillRequest: response:', response);

    try {
      let newOrChangedBlocks = parseJSONResponse(response);
      if (
        newOrChangedBlocks &&
        Array.isArray(newOrChangedBlocks) &&
        newOrChangedBlocks.length === 1 &&
        typeof newOrChangedBlocks[0] === 'object' &&
        !('type' in newOrChangedBlocks[0]) &&
        'children' in newOrChangedBlocks[0]
      ) {
        newOrChangedBlocks = newOrChangedBlocks[0].children;
        debug('fix 1', newOrChangedBlocks);
      }
      if (
        newOrChangedBlocks &&
        !Array.isArray(newOrChangedBlocks) &&
        typeof newOrChangedBlocks === 'object' &&
        'children' in newOrChangedBlocks
      ) {
        newOrChangedBlocks = newOrChangedBlocks.children;
        debug('fix 2', newOrChangedBlocks);
      }

      if (!Array.isArray(newOrChangedBlocks)) {
        debug('The response was not an array.');
        messages.push(reply);
        messages.push({
          role: 'user',
          content:
            "Your response was not an array of elements. No comments. Don't apologize.",
        });
        done = false;
        return;
      }
      debug('newOrChangedBlocks %j', newOrChangedBlocks);
      if (!newOrChangedBlocks.every((el) => isElement(el))) {
        debug('some were not elements: %j', newOrChangedBlocks);
        debug('The response was not an array of valid elements.');
        messages.push(reply);
        messages.push({
          role: 'user',
          content:
            "Your response was not an array of valid elements. No comments. Don't apologize",
        });
        done = false;
        return;
      }
      done = true;
      return assembleDocument(content, newOrChangedBlocks);
    } catch (err) {
      done = false;
      messages.push(reply);
      messages.push({
        role: 'user',
        content: `I could not parse the output as JSON. The error was "${
          (err as Error).message
        }". Please reply with a valid JSON list of valid elements to fulfil the request. No comments. Don't apologize.`,
      });
      done = false;
      // eslint-disable-next-line no-console
      console.error('Error parsing chat assistant output to JSON', err);
      // eslint-disable-next-line no-console
      console.error('text was', response);
    }
    return undefined;
  };

  while (!done && maxIterations > 0) {
    maxIterations -= 1;
    console.log(`------------------- ITERATION -${maxIterations}`, messages);
    const result = await generateChatCompletion();
    reply = result.choices[0].message;

    if (!haveRelevantBlockIds) {
      parseRelevantBlockIds();
      continue;
    }

    if (reply.function_call) {
      await makeFunctionCall();
    } else if (haveRelevantBlockIds) {
      done = true;
    }

    console.log('RESULT %j', reply);

    if (done) {
      const shouldReturn = generateFinalReply();
      if (shouldReturn) {
        return shouldReturn;
      }
    }
  }

  return getDefined(generateFinalReply(), 'could not generate reply');
};
