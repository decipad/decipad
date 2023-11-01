import {
  AssistantMessage,
  Message,
  UserMessage,
  useAIChatHistory,
} from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { useCallback } from 'react';
import { EditorController } from '@decipad/notebook-tabs';
import {
  ELEMENT_CODE_LINE_V2,
  ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_STRUCTURED_VARNAME,
} from '@decipad/editor-types';
import { ELEMENT_PARAGRAPH, insertNodes } from '@udecode/plate';
import { nanoid } from 'nanoid';

export interface ChatAssistantHelperOptions {
  chatId: string;
  addMessage: (message: Message) => unknown;
  updateMessage: (message: Message) => unknown;
  deleteMessage: (messageId: string) => unknown;
  sendPrompt: (prompt: string) => unknown;
  controller: EditorController;
}

export interface ChatAssistantHelperResult {
  getChatAgentResponse: (
    allMessages: Message[],
    userMessage: Message,
    assistantMessage: Message
  ) => void;
}

export const useChatAssistantHelper = ({
  chatId,
  addMessage,
  updateMessage,
  deleteMessage,
  sendPrompt,
  controller,
}: ChatAssistantHelperOptions): ChatAssistantHelperResult => {
  const toast = useToast();

  const [
    conversationSystemPrompt,
    functionSystemPrompt,
    conversationTemperature,
    functionTemperature,
    useConversationPreprompt,
    useFunctionPreprompt,
  ] = useAIChatHistory((state) => [
    state.conversationSystemPrompt,
    state.functionSystemPrompt,
    state.conversationTemperature,
    state.functionTemperature,
    state.useConversationPreprompt,
    state.useFunctionPreprompt,
  ]);

  const messageFunctionAgent = useCallback(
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
          agent: 'function',
          prompt: functionSystemPrompt,
          temperature: functionTemperature,
          usePreprompt: useFunctionPreprompt,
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
          content: `Adding changes: ${functionCall.name} with ${JSON.stringify(
            args
          )}`,
          id: nanoid(),
        });

        switch (functionCall.name) {
          case 'add_variable':
            insertNodes(
              editor,
              [
                {
                  type: ELEMENT_CODE_LINE_V2,
                  children: [
                    {
                      type: ELEMENT_STRUCTURED_VARNAME,
                      children: [
                        {
                          text: args.label.split(' ').join(''),
                        },
                      ],
                    },
                    {
                      type: ELEMENT_CODE_LINE_V2_CODE,
                      children: [
                        {
                          text: `${args.value} ${args.unit || ''}`,
                        },
                      ],
                    },
                  ],
                },
              ],
              { at: [editor.children.length] }
            );
            break;
          case 'add_calculation':
            insertNodes(
              editor,
              [
                {
                  type: ELEMENT_CODE_LINE_V2,
                  children: [
                    {
                      type: ELEMENT_STRUCTURED_VARNAME,
                      children: [
                        {
                          text: args.label.split(' ').join(''),
                        },
                      ],
                    },
                    {
                      type: ELEMENT_CODE_LINE_V2_CODE,
                      children: [
                        {
                          text: args.math_statement,
                        },
                      ],
                    },
                  ],
                },
              ],
              { at: [editor.children.length] }
            );
            break;
          case 'add_paragraph':
            insertNodes(
              editor,
              [
                {
                  type: ELEMENT_PARAGRAPH,
                  children: [
                    {
                      text: args.label,
                    },
                  ],
                },
              ],
              { at: [editor.children.length] }
            );
            break;
          default:
            break;
        }
        return messageFunctionAgent(
          messages.concat(chatAssistantResponse),
          userMessage
        );
      }

      if (!('function_call' in chatAssistantResponse)) {
        addMessage({
          role: 'assistant',
          id: nanoid(),
          content: chatAssistantResponse.content,
          status: 'success',
          replyTo: userMessage.id,
        });
      }
    },
    [chatId, addMessage, controller.SubEditors]
  );

  const messageConversationAgent = useCallback(
    async (
      messages: Message[],
      userMessage: UserMessage,
      agentMessage: AssistantMessage,
      attempt: number = 0
    ) => {
      const messagesToSend = messages.filter(
        (message) => !(message.type === 'action')
      );

      const response = await fetch(`/api/ai/chat/${chatId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: messagesToSend.map((message) => {
            const {
              id: _id,
              replyTo: _replyTo,
              status: _status,
              type: _type,
              ...rest
            } = message;
            return rest;
          }),
          agent: 'conversation',
          prompt: conversationSystemPrompt,
          temperature: conversationTemperature,
          usePreprompt: useConversationPreprompt,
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
            args = { prompt: functionCall.arguments };
          }
        }

        if (functionCall.name === 'make_changes' && args.prompt) {
          deleteMessage(agentMessage.id);
          const newUserMessage: UserMessage = {
            role: 'user',
            type: 'action',
            content: `Asked to: ${args.prompt}`,
            id: nanoid(),
          };
          addMessage(newUserMessage);
          messageFunctionAgent(messages, newUserMessage);
        } else if (attempt < 3) {
          return messageConversationAgent(
            messagesToSend,
            userMessage,
            agentMessage,
            attempt + 1
          );
        } else {
          updateMessage({
            ...agentMessage,
            status: 'error',
            content: 'Could not understand user prompt',
          });
        }
      } else {
        updateMessage({
          ...agentMessage,
          status: 'success',
          content: chatAssistantResponse.content,
        });
      }
    },
    [addMessage, updateMessage, deleteMessage, messageFunctionAgent, chatId]
  );

  const getChatAgentResponse = useCallback(
    async (
      messages: Message[],
      userMessage: Message,
      agentMessage: AssistantMessage,
      agentToUse: 'conversation' | 'function' = 'conversation'
    ) => {
      try {
        await messageConversationAgent(messages, userMessage, agentMessage);
      } catch (err) {
        console.error(err);
        toast.error(
          "Couldn't get response from AI assistant. Please try again later."
        );
      }
    },
    [messageConversationAgent, toast]
  );

  const nogetChatAgentResponse = useCallback(
    async (
      messages: Message[],
      userMessage: Message,
      agentMessage: Message,
      agentToUse: 'conversation' | 'function' = 'conversation'
    ) => {
      try {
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
                ...rest
              } = message;
              return rest;
            }),
            agent: agentToUse,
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

          // remove new lines from arguments
          functionCall.arguments = functionCall.arguments.replace(
            /(\r\n|\n|\r)/gm,
            ''
          );

          const args = JSON.parse(functionCall.arguments);

          const editor = controller.SubEditors[0];

          if (!(functionCall.name === 'make_changes')) {
            addMessage({
              role: 'assistant',
              content: `Calling function ${
                functionCall.name
              } with arguments ${JSON.stringify(args)}`,
              id: nanoid(),
              status: 'success',
              replyTo: userMessage.id,
            });
          }

          switch (functionCall.name) {
            case 'add_variable':
              insertNodes(
                editor,
                [
                  {
                    type: ELEMENT_CODE_LINE_V2,
                    children: [
                      {
                        type: ELEMENT_STRUCTURED_VARNAME,
                        children: [
                          {
                            text: args.label.split(' ').join(''),
                          },
                        ],
                      },
                      {
                        type: ELEMENT_CODE_LINE_V2_CODE,
                        children: [
                          {
                            text: `${args.value} ${args.unit || ''}`,
                          },
                        ],
                      },
                    ],
                  },
                ],
                { at: [editor.children.length] }
              );
              break;
            case 'add_calculation':
              insertNodes(
                editor,
                [
                  {
                    type: ELEMENT_CODE_LINE_V2,
                    children: [
                      {
                        type: ELEMENT_STRUCTURED_VARNAME,
                        children: [
                          {
                            text: args.label.split(' ').join(''),
                          },
                        ],
                      },
                      {
                        type: ELEMENT_CODE_LINE_V2_CODE,
                        children: [
                          {
                            text: args.math_statement,
                          },
                        ],
                      },
                    ],
                  },
                ],
                { at: [editor.children.length] }
              );
              break;
            case 'add_paragraph':
              insertNodes(
                editor,
                [
                  {
                    type: ELEMENT_PARAGRAPH,
                    children: [
                      {
                        text: args.label,
                      },
                    ],
                  },
                ],
                { at: [editor.children.length] }
              );
              break;
            default:
              break;
          }

          let useAgent = agentToUse;

          if (functionCall.name === 'make_changes') {
            useAgent = 'function';
            addMessage({
              role: 'user',
              content: args.prompt,
              id: nanoid(),
            });
          }

          if (functionCall.name === 'change_element') {
            sendPrompt(args.prompt);
            updateMessage({
              ...(agentMessage as AssistantMessage),
              content: 'Done!',
              status: 'success',
            });
            return;
          }

          if (functionCall.name === 'summarize') {
            useAgent = 'conversation';
            updateMessage({
              ...(agentMessage as AssistantMessage),
              content: 'Done!',
              status: 'success',
            });
            return;
          }

          return getChatAgentResponse(
            messages.concat(chatAssistantResponse),
            userMessage,
            agentMessage,
            useAgent
          );
        }

        if (!('function_call' in chatAssistantResponse)) {
          deleteMessage(agentMessage.id);
          addMessage({
            role: 'assistant',
            id: nanoid(),
            content: chatAssistantResponse.content,
            status: 'success',
            replyTo: userMessage.id,
          });
        }
      } catch (err) {
        console.error(err);
        updateMessage({
          ...(agentMessage as AssistantMessage),
          content: err.message,
          status: 'error',
        });
        toast.error(
          "Couldn't get response from AI assistant. Please try again later."
        );
      }
    },
    [
      addMessage,
      chatId,
      controller.SubEditors,
      toast,
      updateMessage,
      sendPrompt,
      deleteMessage,
    ]
  );

  return {
    getChatAgentResponse,
  };
};
