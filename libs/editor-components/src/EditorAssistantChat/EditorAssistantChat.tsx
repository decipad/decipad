import { AssistantChat } from '@decipad/ui';
import { useAssistantChat } from './hooks';
import { useAISettings, useAiUsage } from '@decipad/react-contexts';

type EditorAssistantChatProps = {
  notebookId: string;
  aiQuotaLimit?: number;
  isPremium?: boolean;
};

export const EditorAssistantChat: React.FC<EditorAssistantChatProps> = ({
  notebookId,
  aiQuotaLimit,
  isPremium,
}) => {
  const { messages, clearChat, sendUserMessage, stopGenerating } =
    useAssistantChat(notebookId);

  const { promptTokensUsed, completionTokensUsed } = useAiUsage();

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
      aiCreditsUsed={promptTokensUsed + completionTokensUsed}
      aiQuotaLimit={aiQuotaLimit}
      isPremium={isPremium}
    />
  );
};
