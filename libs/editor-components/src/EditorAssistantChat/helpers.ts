import { Message } from '@decipad/react-contexts';
import { NotebookAssistantEventProgress } from './types';
import { ChatCompletionMessage } from 'openai/resources';

export const FRIENDLY_AI_MODE_NAMES = {
  ask: 'conversation',
  create: 'modelling',
  assist: 'assistance',
};

export const humanizeFunctionName = (name: string) => {
  switch (name) {
    case 'add_variable':
      return 'Added a new variable to notebook';
    case 'add_calculation':
      return 'Added a new calculation to notebook';
    case 'add_paragraph':
      return 'Added a new paragraph to notebook';
    case 'variable_to_input_widget':
      return 'Turned variable into an input widget';
    case 'add_table':
      return 'Added a new table to notebook';
    case 'input_widget_to_slider':
      return 'Turned an input widget into a slider';
    case 'upload_file_by_url':
      return 'Uploaded a file from URL';
    default:
      return name;
  }
};

export const humanizeMotebookAssistantProgressMessage = (
  message: NotebookAssistantEventProgress
) => {
  switch (message.action) {
    case 'asked for block ids':
      return 'Looking where to apply changes';
    case 'asked for internal element ids':
      return 'Looking for the relevant elements';
    case 'asked to summarize changes':
      return 'Summarizing changes';
    case 'generating decipad language code':
      return 'Generating Decipad language code';
    case 'have block ids':
      return 'Found where to apply changes';
    case 'have decipad language code':
      return 'Generated Decipad language code';
    case 'have instruction index':
      return 'Found the relevant instructions';
    case 'have new version of the document':
      return 'Have new version of the document';
    case 'have response from the agent':
      return 'Got response from the agent';
    case 'have specific element ids':
      return 'Found the relevant elements';
    case 'have summary of changes':
      return 'Have summary of changes';
    case 'sent initial instructions':
      return 'Sent initial instructions';
    case 'sent relevant blocks':
      return 'Sent the relevant blocks';
    case 'sent relevant instructions':
      return 'Sent the relevant instructions';
    case 'sent the relevant elements':
      return 'Sent the relevant elements';
  }
};

export const mapChatHistoryToGPTChat = (
  data: Message[]
): ChatCompletionMessage[] => {
  const newHistory = data
    .map((message) => {
      const { type, content } = message;
      console.log(message);
      if (type === 'user') {
        return {
          role: 'user',
          content,
        } as ChatCompletionMessage;
      }
      if (type === 'assistant') {
        return {
          role: 'assistant',
          content,
        } as ChatCompletionMessage;
      }
      if (type === 'event') {
        const { events } = message;
        if (!events) {
          return {
            role: 'assistant',
            content,
          } as ChatCompletionMessage;
        }
        return events.map((event) => {
          const { content: eventContent, function_call: functionCall } = event;
          return {
            role: 'assistant',
            content: !functionCall ? eventContent : null,
            function_call: functionCall,
          } as ChatCompletionMessage;
        });
      }
      throw new Error('Invalid message type');
    })
    .flat();
  console.log(newHistory);
  return newHistory;
};
