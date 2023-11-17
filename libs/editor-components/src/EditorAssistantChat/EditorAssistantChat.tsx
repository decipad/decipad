import { AssistantChat } from '@decipad/ui';
import { useAssistantChat } from './hooks';
import { useAISettings } from '@decipad/react-contexts';
import { MinimalRootEditor } from '@decipad/editor-types';

type EditorAssistantChatProps = {
  notebookId: string;
  controller: MinimalRootEditor;
};

export const EditorAssistantChat: React.FC<EditorAssistantChatProps> = ({
  notebookId,
  controller,
}) => {
  const { messages, clearChat, sendUserMessage } = useAssistantChat(
    notebookId,
    controller
  );

  const generatingChatResponse = useAISettings(
    (state) => state.generatingChatResponse
  );

  return (
    <AssistantChat
      messages={messages}
      sendMessage={sendUserMessage}
      clearChat={clearChat}
      isGenerating={generatingChatResponse}
    />
  );
};
