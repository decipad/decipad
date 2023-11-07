import type { EditorController } from '@decipad/notebook-tabs';
import {
  useAIChatHistory,
  AssistantMessage,
  UserMessage,
  useAISettings,
} from '@decipad/react-contexts';

import { nanoid } from 'nanoid';
import { useCallback, useMemo } from 'react';
import { useNotebookAssistantHelper } from './useNotebookAssistantHelper';
import { useChatAssistantHelper } from './useChatAssistantHelper';
import { FRIENDLY_AI_MODE_NAMES } from './helpers';

export const useAssistantChat = (
  notebookId: string,
  controller: EditorController
) => {
  const [
    chats,
    addMessage,
    updateAssistantMessage,
    deleteMessage,
    clearMessages,
  ] = useAIChatHistory((state) => [
    state.chats,
    state.addMessage,
    state.updateAssistantMessage,
    state.deleteMessage,
    state.clearMessages,
  ]);

  const [aiMode, setGeneratingChatResponse] = useAISettings((state) => [
    state.aiMode,
    state.setGeneratingChatResponse,
  ]);

  const messages = useMemo(() => chats[notebookId] || [], [chats, notebookId]);

  const clearChat = clearMessages(notebookId);
  const handleAddMessage = addMessage(notebookId);
  const handleUpdateAssistantMessage = updateAssistantMessage(notebookId);
  const handleDeleteMessage = deleteMessage(notebookId);

  const { sendPrompt } = useNotebookAssistantHelper({
    notebookId,
    controller,
    addMessage: handleAddMessage,
    deleteMessage: handleDeleteMessage,
    onceDone: useCallback(() => {}, []),
  });

  const { getChatAgentResponse } = useChatAssistantHelper({
    notebookId,
    sendPrompt,
    controller,
  });

  const sendUserMessage = useCallback(
    async (message: string) => {
      const newMessage: UserMessage = {
        role: 'user',
        content: message,
        id: nanoid(),
      };

      const newCommandMessage: AssistantMessage = {
        role: 'assistant',
        content: `Assistant entered ${FRIENDLY_AI_MODE_NAMES[aiMode]} mode`,
        type: 'event',
        replyTo: newMessage.id,
        id: nanoid(),
      };

      const updatedMessages = [...messages, newMessage, newCommandMessage];

      handleAddMessage(newMessage);
      handleAddMessage(newCommandMessage);

      setGeneratingChatResponse(true);

      const newResponse: AssistantMessage = {
        content: 'Started generating response...',
        role: 'assistant',
        type: 'event',
        id: nanoid(),
        replyTo: newMessage.id,
      };

      handleAddMessage(newResponse);

      await getChatAgentResponse(
        updatedMessages,
        newMessage,
        newResponse,
        aiMode
      );

      setGeneratingChatResponse(false);
    },
    [
      handleAddMessage,
      messages,
      getChatAgentResponse,
      aiMode,
      setGeneratingChatResponse,
    ]
  );

  return {
    messages,
    clearChat,
    sendUserMessage,
  };
};
