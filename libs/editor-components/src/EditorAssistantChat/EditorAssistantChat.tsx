import { AssistantChat } from '@decipad/ui';
import { useAssistantChat } from './useAssistantChat';
import { useAiUsage } from '@decipad/react-contexts';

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
  const {
    messages,
    clearChat,
    sendUserMessage,
    stopGenerating,
    regenerateResponse,
    isGeneratingResponse,
    currentUserMessage,
  } = useAssistantChat(notebookId);

  const { promptTokensUsed, completionTokensUsed } = useAiUsage();

  return (
    <AssistantChat
      messages={messages}
      sendMessage={sendUserMessage}
      clearChat={clearChat}
      stopGenerating={stopGenerating}
      regenerateResponse={regenerateResponse}
      isGenerating={isGeneratingResponse}
      currentUserMessage={currentUserMessage}
      aiCreditsUsed={promptTokensUsed + completionTokensUsed}
      aiQuotaLimit={aiQuotaLimit}
      isPremium={isPremium}
    />
  );
};
