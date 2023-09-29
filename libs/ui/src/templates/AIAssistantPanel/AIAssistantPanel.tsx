import {
  AIResponseRating,
  Message,
  useAIChatHistory,
} from '@decipad/react-contexts';
import { AssistantChat } from '@decipad/ui';
import { useCallback, useMemo } from 'react';

type AIAssistantPanelProps = {
  notebookId: string;
};

export const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({
  notebookId,
}) => {
  const chats = useAIChatHistory((state) => state.chats);
  const addMessage = useAIChatHistory((state) => state.addMessage);
  const deleteMessage = useAIChatHistory((state) => state.deleteMessage);
  const clearMessages = useAIChatHistory((state) => state.clearMessages);
  const ratedResponses = useAIChatHistory((state) => state.ratedResponses);
  const rateResponse = useAIChatHistory((state) => state.rateResponse);

  const messages = useMemo(
    () => chats.find((chat) => chat.notebookId === notebookId)?.messages || [],
    [chats, notebookId]
  );

  const handleAddMessage = useCallback(
    (message: Message) => {
      addMessage(notebookId, message);
    },
    [addMessage, notebookId]
  );

  const handleDeleteMessage = useCallback(
    (id: string) => {
      deleteMessage(notebookId, id);
    },
    [deleteMessage, notebookId]
  );

  const handleClearMessages = useCallback(() => {
    clearMessages(notebookId);
  }, [clearMessages, notebookId]);

  const handleRateResponse = useCallback(
    (id: string, rating: AIResponseRating) => {
      rateResponse(notebookId, id, rating);
    },
    [rateResponse, notebookId]
  );

  return (
    <AssistantChat
      messages={messages}
      addMessage={handleAddMessage}
      deleteMessage={handleDeleteMessage}
      clearMessages={handleClearMessages}
      ratedResponses={ratedResponses}
      rateResponse={handleRateResponse}
    />
  );
};
