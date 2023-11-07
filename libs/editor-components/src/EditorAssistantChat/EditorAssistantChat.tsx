import { AssistantChat } from '@decipad/ui';
import { useAssistantChat } from './hooks';
import { EditorController } from '@decipad/notebook-tabs';

type EditorAssistantChatProps = {
  notebookId: string;
  controller: EditorController;
};

export const EditorAssistantChat: React.FC<EditorAssistantChatProps> = ({
  notebookId,
  controller,
}) => {
  const { messages, clearChat, sendUserMessage } = useAssistantChat(
    notebookId,
    controller
  );

  return (
    <AssistantChat
      messages={messages}
      sendMessage={sendUserMessage}
      clearChat={clearChat}
    />
  );
};
