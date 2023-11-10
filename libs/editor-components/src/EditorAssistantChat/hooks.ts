import type { EditorController } from '@decipad/notebook-tabs';
import {
  useAIChatHistory,
  UserMessage,
  useAISettings,
  EventMessage,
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
        type: 'user',
        content: message,
        status: 'success',
        id: nanoid(),
        timestamp: Date.now(),
      };

      const newCommandMessage: EventMessage = {
        type: 'event',
        content: `Assistant entered ${FRIENDLY_AI_MODE_NAMES[aiMode]} mode`,
        status: 'success',
        timestamp: Date.now(),
        replyTo: newMessage.id,
        id: nanoid(),
      };

      const updatedMessages = [...messages, newMessage, newCommandMessage];

      handleAddMessage(newMessage);
      handleAddMessage(newCommandMessage);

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
