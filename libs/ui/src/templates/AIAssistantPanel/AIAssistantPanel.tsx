import { useAIChatHistory } from '@decipad/react-contexts';
import { AssistantChat } from '@decipad/ui';

export const AIAssistantPanel: React.FC = () => {
  const messages = useAIChatHistory((state) => state.messages);
  const addMessage = useAIChatHistory((state) => state.addMessage);
  const deleteMessage = useAIChatHistory((state) => state.deleteMessage);
  const clearMessages = useAIChatHistory((state) => state.clearMessages);
  const ratedResponses = useAIChatHistory((state) => state.ratedResponses);
  const rateResponse = useAIChatHistory((state) => state.rateResponse);

  return (
    <AssistantChat
      messages={messages}
      addMessage={addMessage}
      deleteMessage={deleteMessage}
      clearMessages={clearMessages}
      ratedResponses={ratedResponses}
      rateResponse={rateResponse}
    />
  );
};
