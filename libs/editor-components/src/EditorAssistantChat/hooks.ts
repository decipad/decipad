import type { EditorController } from '@decipad/notebook-tabs';
import {
  type Message,
  useAIChatHistory,
  AssistantMessage,
} from '@decipad/react-contexts';

import { nanoid } from 'nanoid';
import { useCallback, useMemo, useState } from 'react';
import { useNotebookAssistantHelper } from './useNotebookAssistantHelper';
import { useChatAssistantHelper } from './useChatAssistantHelper';

export const useAssistantChat = (
  notebookId: string,
  controller: EditorController
) => {
  const [chats, addMessage, updateMessage, deleteMessage, clearMessages] =
    useAIChatHistory((state) => [
      state.chats,
      state.addMessage,
      state.updateMessage,
      state.deleteMessage,
      state.clearMessages,
    ]);

  const messages = useMemo(() => chats[notebookId] || [], [chats, notebookId]);

  const clearChat = clearMessages(notebookId);
  const handleAddMessage = addMessage(notebookId);
  const handleUpdateMessage = updateMessage(notebookId);
  const handleDeleteMessage = deleteMessage(notebookId);

  const [isGeneratingResponse, setIsGeneratingResponse] = useState(false);

  const { sendPrompt, isGeneratingChanges } = useNotebookAssistantHelper({
    notebookId,
    controller,
    onceDone: useCallback(() => {
      console.debug('once done');
    }, []),
  });

  const { getChatAgentResponse } = useChatAssistantHelper({
    addMessage: handleAddMessage,
    updateMessage: handleUpdateMessage,
    deleteMessage: handleDeleteMessage,
    chatId: notebookId,
    sendPrompt,
    controller,
  });

  const sendUserMessage = useCallback(
    async (content: string) => {
      const newMessage: Message = {
        role: 'user',
        content,
        id: nanoid(),
      };

      const updatedMessages = [...messages, newMessage];

      handleAddMessage(newMessage);
      setIsGeneratingResponse(true);

      const newResponse: AssistantMessage = {
        content: 'Generating response...',
        role: 'assistant',
        status: 'pending',
        id: nanoid(),
        replyTo: newMessage.id,
      };

      handleAddMessage(newResponse);

      await getChatAgentResponse(updatedMessages, newMessage, newResponse);

      setIsGeneratingResponse(false);
    },
    [handleAddMessage, messages, getChatAgentResponse]
  );

  return {
    messages,
    clearChat,
    sendUserMessage,
    isGeneratingResponse,
    isGeneratingChanges,
  };
};
