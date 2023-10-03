import { useAIChatHistory } from '@decipad/react-contexts';
import { AssistantChat } from '@decipad/ui';
import { useMemo } from 'react';

type EditorAssistantChatProps = {
  notebookId: string;
};

export const EditorAssistantChat: React.FC<EditorAssistantChatProps> = ({
  notebookId,
}) => {
  const chats = useAIChatHistory((state) => state.chats);
  const addMessage = useAIChatHistory((state) => state.addMessage);
  const deleteMessage = useAIChatHistory((state) => state.deleteMessage);
  const clearMessages = useAIChatHistory((state) => state.clearMessages);
  const ratedResponses = useAIChatHistory((state) => state.ratedResponses);
  const rateResponse = useAIChatHistory((state) => state.rateResponse);

  const messages = useMemo(() => chats[notebookId] || [], [chats, notebookId]);

  return (
    <AssistantChat
      notebookId={notebookId}
      messages={messages}
      addMessage={addMessage(notebookId)}
      deleteMessage={deleteMessage(notebookId)}
      clearMessages={clearMessages(notebookId)}
      ratedResponses={ratedResponses}
      rateResponse={rateResponse(notebookId)}
    />
  );
};
