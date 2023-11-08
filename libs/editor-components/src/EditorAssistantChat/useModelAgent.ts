import {
  EventMessage,
  Message,
  UserMessage,
  useAIChatHistory,
  useAISettings,
  useComputer,
} from '@decipad/react-contexts';
import { useCallback } from 'react';
import { AgentAPIPayload } from './types';
import { ChatCompletionMessage } from 'openai/resources';
import { nanoid } from 'nanoid';
import { EditorController } from '@decipad/notebook-tabs';
import { humanizeFunctionName } from './helpers';
import {
  addCalculation,
  addParagraph,
  addTable,
  addVariable,
  turnVarToInputWidget,
  turnVarToSlider,
  uploadFileByUrl,
} from './notebook-mutations';

type ModelAgentOptions = {
  controller: EditorController;
  notebookId: string;
};

export const useModelAgent = ({
  notebookId,
  controller,
}: ModelAgentOptions) => {
  const aiConfig = useAISettings((state) => state.aiConfig);

  const addMessage = useAIChatHistory((state) => state.addMessage);

  const handleAddMessage = addMessage(notebookId);

  const computer = useComputer();

  const agentConfig = aiConfig.createMode;

  const initCreateAgent = useCallback(
    async (
      messages: Message[],
      userMessage: UserMessage,
      eventGroupId: string
    ) => {
      const body: AgentAPIPayload = {
        messages: messages.map((message) => {
          const { id: _id, replyTo: _replyTo, type: _type, ...rest } = message;
          return rest;
        }),
        agent: 'create',
        config: agentConfig,
      };

      const response = await fetch(`/api/ai/chat/${notebookId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (response.status !== 200) {
        const err = await response.json();

        if (err.name === 'Error') {
          throw new Error(err.message);
        }
      }

      const message: ChatCompletionMessage = await response.json();

      if (message.function_call) {
        const { function_call: functionCall } = message;

        // try to parse the arguments
        functionCall.arguments = functionCall.arguments.replace(
          /(\r\n|\n|\r)/gm,
          ''
        );

        let args: any = {};

        try {
          args = JSON.parse(functionCall.arguments);
        } catch (err) {
          try {
            functionCall.arguments = functionCall.arguments.replace(
              /prompt/g,
              '"prompt"'
            );
            args = JSON.parse(functionCall.arguments);
          } catch (_) {
            handleAddMessage({
              role: 'assistant',
              type: 'error',
              content: `Failed to parse function arguments inside`,
              id: nanoid(),
            });
          }
        }

        // Using only first tab for now
        const editor = controller.SubEditors[0];

        handleAddMessage({
          role: 'assistant',
          type: 'event',
          content: humanizeFunctionName(functionCall.name),
          id: nanoid(),
          groupId: eventGroupId,
          replyTo: userMessage.id,
        });

        switch (functionCall.name) {
          case 'add_variable':
            addVariable(args, editor);
            break;
          case 'add_calculation':
            addCalculation(args, editor);
            break;
          case 'add_paragraph':
            addParagraph(args, editor);
            break;
          case 'variable_to_input_widget':
            turnVarToInputWidget(args, editor);
            break;
          case 'add_table':
            addTable(args, editor);
            break;
          case 'input_widget_to_slider':
            turnVarToSlider(args, editor);
            break;
          case 'upload_file_by_url':
            if (computer) {
              uploadFileByUrl(args, editor, computer);
            }
            break;
        }

        const syntheticMessage: EventMessage = {
          ...message,
          id: nanoid(),
          role: 'assistant',
          type: 'event',
          replyTo: userMessage.id,
        };

        // Recursively call the agent again until we get a response without a function call
        return initCreateAgent(
          messages.concat(syntheticMessage),
          userMessage,
          eventGroupId
        );
      }

      if (!('function_call' in message)) {
        handleAddMessage({
          role: 'assistant',
          id: nanoid(),
          content: 'All done! What else can I help you with?',
          type: 'message',
          replyTo: userMessage.id,
        });
      }
    },
    [agentConfig, computer, controller, handleAddMessage, notebookId]
  );

  return {
    initCreateAgent,
  };
};
