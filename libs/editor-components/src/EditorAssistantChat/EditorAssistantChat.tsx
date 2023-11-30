import { AssistantChat } from '@decipad/ui';
import { useAssistantChat } from './hooks';
import { useAISettings } from '@decipad/react-contexts';

type EditorAssistantChatProps = {
  notebookId: string;
};

export const EditorAssistantChat: React.FC<EditorAssistantChatProps> = ({
  notebookId,
}) => {
  const { messages, clearChat, sendUserMessage, stopGenerating } =
    useAssistantChat(notebookId);

  const generatingChatResponse = useAISettings(
    (state) => state.generatingChatResponse
  );

  return (
    <AssistantChat
      messages={messages}
      sendMessage={sendUserMessage}
      clearChat={clearChat}
      stopGenerating={stopGenerating}
      isGenerating={generatingChatResponse}
    />
  );
};
