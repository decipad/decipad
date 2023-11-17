import type { EditorController } from '@decipad/notebook-tabs';
import {
  useAIChatHistory,
  UserMessage,
  useAISettings,
} from '@decipad/react-contexts';

import { nanoid } from 'nanoid';
import { useCallback, useMemo } from 'react';

import { useChatAssistantHelper } from './useChatAssistantHelper';

export const useAssistantChat = (
  notebookId: string,
  controller: EditorController
) => {
  const [chats, addMessage, deleteMessage, clearMessages] = useAIChatHistory(
    (state) => [
      state.chats,
      state.addMessage,
      state.deleteMessage,
      state.clearMessages,
    ]
  );

  const [aiMode, setGeneratingChatResponse] = useAISettings((state) => [
    state.aiMode,
    state.setGeneratingChatResponse,
  ]);

  const messages = useMemo(() => chats[notebookId] || [], [chats, notebookId]);

  const clearChat = clearMessages(notebookId);
  const handleAddMessage = addMessage(notebookId);

  const handleDeleteMessage = deleteMessage(notebookId);

  const { getChatAgentResponse } = useChatAssistantHelper({
    notebookId,
    controller,
  });

  const sendUserMessage = useCallback(
    async (message: string) => {
      const newMessage: UserMessage = {
        type: 'user',
        content: message,
        status: 'success',
        id: nanoid(),
        timestamp: Date.now(),
      };

      const updatedMessages = [...messages, newMessage];

      handleAddMessage(newMessage);

      setGeneratingChatResponse(true);

      await getChatAgentResponse(updatedMessages, newMessage, aiMode);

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
