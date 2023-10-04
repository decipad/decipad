import { useAIChatHistory } from '@decipad/react-contexts';
import { AssistantChat } from '@decipad/ui';
import { useAssistantChat } from './hooks';
import { noop } from '@decipad/utils';
import { EditorController } from '@decipad/notebook-tabs';

type EditorAssistantChatProps = {
  notebookId: string;
  controller: EditorController;
};

export const EditorAssistantChat: React.FC<EditorAssistantChatProps> = ({
  notebookId,
  controller,
}) => {
  const clearMessages = useAIChatHistory((state) => state.clearMessages);
  const rateResponse = useAIChatHistory((state) => state.rateResponse);

  const { messages, sendUserMessage, regenerateResponse, loading } =
    useAssistantChat(notebookId, controller);

  return (
    <AssistantChat
      messages={messages}
      sendMessage={sendUserMessage}
      regenerateResponse={regenerateResponse}
      suggestChanges={noop}
      loading={loading}
      clearMessages={clearMessages(notebookId)}
      rateResponse={rateResponse(notebookId)}
    />
  );
};
