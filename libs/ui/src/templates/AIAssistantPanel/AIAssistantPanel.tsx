import { useAIChatHistory } from '@decipad/react-contexts';
import { AssistantChat } from '@decipad/ui';

export const AIAssistantPanel: React.FC = () => {
  const messages = useAIChatHistory((state) => state.messages);
  const addMessage = useAIChatHistory((state) => state.addMessage);
  const clearMessages = useAIChatHistory((state) => state.clearMessages);
  const ratedResponses = useAIChatHistory((state) => state.ratedResponses);

  return (
    <AssistantChat
      messages={messages}
      addMessage={addMessage}
      clearMessages={clearMessages}
      ratedResponses={ratedResponses}
    />
  );
};
