import { AssistantChat } from '@decipad/ui';
import { useAssistantChat } from './hooks';
import { EditorController } from '@decipad/notebook-tabs';
import {
  CONVERSATION_SYSTEM_PROMPT,
  FUNCTION_SYSTEM_PROMPT,
  useAIChatHistory,
} from '@decipad/react-contexts';
import { useState } from 'react';

type EditorAssistantChatProps = {
  notebookId: string;
  controller: EditorController;
};

export const EditorAssistantChat: React.FC<EditorAssistantChatProps> = ({
  notebookId,
  controller,
}) => {
  const {
    messages,
    clearChat,
    sendUserMessage,
    isGeneratingResponse,
    isGeneratingChanges,
  } = useAssistantChat(notebookId, controller);

  const [
    conversationSystemPrompt,
    functionSystemPrompt,
    updateConversationSystemPrompt,
    updateFunctionSystemPrompt,
  ] = useAIChatHistory((state) => [
    state.conversationSystemPrompt,
    state.functionSystemPrompt,
    state.updateConversationSystemPrompt,
    state.updateFunctionSystemPrompt,
  ]);

  const [isPrompting, setIsPrompting] = useState(true);

  // listen to cmd + shift + k + l to toggle prompt
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'y' && e.shiftKey && e.metaKey) {
      setIsPrompting((prev) => !prev);
    }
  };

  const initialPrompts = {
    conversationSystemPrompt: CONVERSATION_SYSTEM_PROMPT,
    functionSystemPrompt: FUNCTION_SYSTEM_PROMPT,
  };

  const resetPrompt = () => {
    updateConversationSystemPrompt(initialPrompts.conversationSystemPrompt);
    updateFunctionSystemPrompt(initialPrompts.functionSystemPrompt);
  };

  // add event listener
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeyDown);
  }

  return (
    <>
      {isPrompting && (
        <div
          css={{
            backgroundColor: 'white',
            position: 'fixed',
            width: 640,
            padding: 20,
            left: 40,
            top: 40,
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            fontSize: 12,
            border: '1px solid #ccc',
          }}
        >
          <label htmlFor="conversationSystemPrompt">
            Conversation System Prompt
          </label>
          <textarea
            css={{ border: '1px solid #ccc' }}
            name="conversationSystemPrompt"
            rows={10}
            value={conversationSystemPrompt}
            onChange={(e) => updateConversationSystemPrompt(e.target.value)}
          />
          <label htmlFor="functionSystemPrompt">Function System Prompt</label>
          <textarea
            css={{ border: '1px solid #ccc' }}
            name="functionSystemPrompt"
            rows={10}
            value={functionSystemPrompt}
            onChange={(e) => updateFunctionSystemPrompt(e.target.value)}
          />
          <button onClick={resetPrompt}>Reset</button>
        </div>
      )}
      <AssistantChat
        messages={messages}
        sendMessage={sendUserMessage}
        isGeneratingResponse={isGeneratingResponse}
        isGeneratingChanges={isGeneratingChanges}
        clearChat={clearChat}
      />
    </>
  );
};
