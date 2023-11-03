import {
  AssistantMessage,
  Message,
  UserMessage,
  useAIChatHistory,
} from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { useCallback } from 'react';
import { EditorController } from '@decipad/notebook-tabs';

import { nanoid } from 'nanoid';
import {
  addCalculation,
  addParagraph,
  addTable,
  addVariable,
  turnVarToInputWidget,
  turnVarToSlider,
  uploadFileByUrl,
} from './functions';
import { functionsToText } from './friendly-actions';
import { Computer } from '@decipad/computer';

export interface ChatAssistantHelperOptions {
  chatId: string;
  addMessage: (message: Message) => unknown;
  updateMessage: (message: Message) => unknown;
  deleteMessage: (messageId: string) => unknown;
  sendPrompt: (prompt: string, agentMessage: AssistantMessage) => unknown;
  controller: EditorController;
  computer?: Computer;
}

export interface ChatAssistantHelperResult {
  getChatAgentResponse: (
    allMessages: Message[],
    userMessage: UserMessage,
    agentMessage: AssistantMessage,
    command: 'ask' | 'create' | 'assist'
  ) => void;
}

export const useChatAssistantHelper = ({
  chatId,
  addMessage,
  updateMessage,
  deleteMessage,
  sendPrompt,
  controller,
  computer,
}: ChatAssistantHelperOptions): ChatAssistantHelperResult => {
  const toast = useToast();

  const aiConfig = useAIChatHistory((state) => state.aiConfig);

  const messageCreateAgent = useCallback(
    async (messages: Message[], userMessage: UserMessage) => {
      const response = await fetch(`/api/ai/chat/${chatId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: messages.map((message) => {
            const {
              id: _id,
              replyTo: _replyTo,
              status: _status,
              type: _type,
              ...rest
            } = message;
            return rest;
          }),
          agent: 'create',
          aiConfig,
        }),
      });

      if (response.status !== 200) {
        const err = await response.json();

        if (err.name === 'Error') {
          throw new Error(err.message);
        }
      }

      const chatAssistantResponse: Message = await response.json();

      console.log(chatAssistantResponse);

      if ('function_call' in chatAssistantResponse) {
        const { function_call: functionCall } = chatAssistantResponse;
        functionCall.arguments = functionCall.arguments.replace(
          /(\r\n|\n|\r)/gm,
          ''
        );

        let args: any = {};

        try {
          args = JSON.parse(functionCall.arguments);
          console.log(args.prompt);
        } catch (err) {
          console.log(err);
          try {
            functionCall.arguments = functionCall.arguments.replace(
              /prompt/g,
              '"prompt"'
            );
            args = JSON.parse(functionCall.arguments);
            console.log(args.prompt);
          } catch (err) {
            addMessage({
              role: 'assistant',
              status: 'error',
              content: `Failed to parse function arguments inside`,
              id: nanoid(),
              replyTo: userMessage.id,
            });
          }
        }

        const editor = controller.SubEditors[0];

        addMessage({
          role: 'user',
          type: 'action',
          content: functionsToText[functionCall.name] ?? 'Done something',
          id: nanoid(),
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
          default:
            break;
        }
        return messageCreateAgent(
          messages.concat(chatAssistantResponse),

          userMessage
        );
      }

      if (!('function_call' in chatAssistantResponse)) {
        addMessage({
          role: 'assistant',
          id: nanoid(),
          content: 'All done! What else can I help you with?',
          status: 'success',
          replyTo: userMessage.id,
        });
      }
    },
    [chatId, aiConfig, controller.SubEditors, addMessage, computer]
  );

  const messageConversationAgent = useCallback(
    async (messages: Message[], agentMessage: AssistantMessage) => {
      const response = await fetch(`/api/ai/chat/${chatId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: messages.map((message) => {
            const {
              id: _id,
              replyTo: _replyTo,
              status: _status,
              type: _type,
              ...rest
            } = message;
            return rest;
          }),
          agent: 'ask',
          aiConfig,
        }),
      });

      if (response.status !== 200) {
        const err = await response.json();

        if (err.name === 'Error') {
          throw new Error(err.message);
        }
      }

      const chatAssistantResponse = await response.json();

      console.log(chatAssistantResponse);

      updateMessage({
        ...agentMessage,
        status: 'success',
        content: chatAssistantResponse.content,
      });
    },
    [chatId, aiConfig, updateMessage]
  );

  const messageAssistAgent = useCallback(
    async (messages: Message[], agentMessage: AssistantMessage) => {
      const hiddenUserMessage = {
        role: 'user',
        content:
          'Respond only with a short prompt stating what changes you need to make starting with "Change..."',
      };
      const sendMessages = messages.concat(hiddenUserMessage);
      const response = await fetch(`/api/ai/chat/${chatId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: sendMessages.map((message) => {
            const {
              id: _id,
              replyTo: _replyTo,
              status: _status,
              type: _type,
              ...rest
            } = message;
            return rest;
          }),
          agent: 'ask',
          aiConfig,
        }),
      });

      if (response.status !== 200) {
        const err = await response.json();

        if (err.name === 'Error') {
          throw new Error(err.message);
        }
      }

      const chatAssistantResponse = await response.json();

      console.log(chatAssistantResponse);

      sendPrompt(chatAssistantResponse.content, agentMessage);
    },
    [chatId, aiConfig, sendPrompt]
  );

  const getChatAgentResponse = useCallback(
    async (
      messages: Message[],
      userMessage: UserMessage,
      agentMessage: AssistantMessage,
      command: 'ask' | 'create' | 'assist' = 'ask'
    ) => {
      try {
        if (command === 'create') {
          deleteMessage(agentMessage.id);
          await messageCreateAgent(messages, userMessage as UserMessage);
        }
        if (command === 'ask') {
          await messageConversationAgent(messages, agentMessage);
        }
        if (command === 'assist') {
          await messageAssistAgent(messages, agentMessage);
        }
      } catch (err) {
        console.error(err);
        toast.error(
          "Couldn't get response from AI assistant. Please try again later."
        );
      }
    },
    [
      messageConversationAgent,
      deleteMessage,
      messageCreateAgent,
      messageAssistAgent,
      toast,
    ]
  );

  return {
    getChatAgentResponse,
  };
};
